export type UploadCategory =
  | "PLAYER_AVATAR"
  | "PLAYER_BANNER"
  | "TEAM_LOGO"
  | "TEAM_BANNER"
  | "ORGANIZER_LOGO"
  | "ORGANIZER_BANNER"
  | "EVENT_BANNER"
  | "PAYMENT_PROOF"
  | "GALLERY";

export interface UploadImageResponse {
  key: string;
  url: string;
}

export async function uploadImageToStorage(
  file: File,
  category: UploadCategory,
  token: string,
): Promise<UploadImageResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3007";
  const res = await fetch(`${baseUrl}/uploads/image?category=${category}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.message || "Gagal mengunggah gambar ke server.");
  }

  return json.data?.data;
}