"use client";

import { useState, useEffect, useCallback } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.kastabola.id";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePushNotifications() {
  const [isSupported, setIsSupported] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] =
    useState<NotificationPermission>("default");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const supported =
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window;

    setIsSupported(supported);

    if (!supported) return;

    setPermission(Notification.permission);

    // Cek apakah device ini sudah terdaftar
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => {
        setIsSubscribed(Boolean(sub));
      })
      .catch(() => {});
  }, []);

  const subscribe = useCallback(async (accessToken: string) => {
    if (!isSupported) return { success: false, message: "Browser tidak mendukung push notification" };

    setIsLoading(true);
    try {
      // 1. Minta izin notifikasi ke user
      const perm = await Notification.requestPermission();
      setPermission(perm);
      if (perm !== "granted") {
        return { success: false, message: "Izin notifikasi ditolak" };
      }

      // 2. Register Service Worker
      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      // 3. Ambil VAPID Public Key dari backend
      const keyRes = await fetch(
        `${API_BASE_URL}/notifications/push/vapid-public-key`,
      );
      if (!keyRes.ok) throw new Error("Gagal mengambil VAPID key");
      const { data } = await keyRes.json();
      const publicKey = data?.publicKey
      
      if (!data?.publicKey) {
        throw new Error("VAPID public key belum diset di backend");
      }

      // 4. Subscribe ke PushManager browser
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
      });

      const subJson = subscription.toJSON();

      // 5. Kirim subscription ke backend dengan Bearer token
      const saveRes = await fetch(
        `${API_BASE_URL}/notifications/push/subscribe`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            endpoint: subJson.endpoint,
            keys: subJson.keys,
            userAgent: navigator.userAgent,
          }),
        },
      );

      if (!saveRes.ok) {
        throw new Error("Gagal menyimpan subscription ke server");
      }

      setIsSubscribed(true);
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || "Terjadi kesalahan saat mengaktifkan notifikasi",
      };
    } finally {
      setIsLoading(false);
    }
  }, [isSupported]);

  const unsubscribe = useCallback(async (accessToken: string) => {
    if (!isSupported) return;

    setIsLoading(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();

      if (subscription) {
        await fetch(`${API_BASE_URL}/notifications/push/unsubscribe`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });

        await subscription.unsubscribe();
      }

      setIsSubscribed(false);
    } finally {
      setIsLoading(false);
    }
  }, [isSupported]);

  return {
    isSupported,
    isSubscribed,
    permission,
    isLoading,
    subscribe,
    unsubscribe,
  };
}