import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | KastaBola",
  description:
    "Kebijakan Privasi mengenai pengumpulan, penggunaan, dan perlindungan data pengguna pada platform KastaBola.",
};

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-background text-foreground py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="border-b border-border-main pb-6 space-y-2">
            <Link
              href="/"
              className="inline-block text-xs font-mono text-brand-volt hover:underline"
            >
              &larr; KEMBALI KE BERANDA
            </Link>
            <h1 className="text-2xl sm:text-3xl font-mono font-bold tracking-tight">
              KEBIJAKAN PRIVASI
            </h1>
            <p className="text-xs font-mono text-muted-foreground">
              Terakhir diperbarui: 1 Desember 2026 &bull; KastaBola
              (kastabola.id)
            </p>
          </div>

          <div className="bg-subcard border border-border-main rounded-2xl p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
            <section className="space-y-2">
              <h2 className="text-base font-mono font-bold text-foreground">
                1. Informasi yang Kami Kumpulkan
              </h2>
              <p>
                Saat Anda mendaftar dan menggunakan layanan{" "}
                <strong className="text-foreground">KastaBola</strong> (
                <span className="text-foreground">https://kastabola.id</span>),
                kami mengumpulkan informasi berikut:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong className="text-foreground">
                    Data Akun &amp; Identitas Google:
                  </strong>{" "}
                  Nama lengkap, alamat email, dan foto profil yang diberikan
                  secara sah saat Anda masuk menggunakan Google Sign-In.
                </li>
                <li>
                  <strong className="text-foreground">
                    Data Profil Pemain &amp; Klub:
                  </strong>{" "}
                  Nickname, posisi bermain, bio, tautan media sosial, logo klub,
                  serta riwayat keikutsertaan pertandingan dan statistik
                  bermain.
                </li>
                <li>
                  <strong className="text-foreground">
                    Data Teknis &amp; Lokasi Venue:
                  </strong>{" "}
                  Informasi perangkat dasar, log sesi autentikasi, serta
                  koordinat lokasi lapangan pertandingan untuk kebutuhan
                  navigasi event.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-mono font-bold text-foreground">
                2. Penggunaan Informasi
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Memverifikasi identitas pengguna dan mengamankan sesi masuk
                  (autentikasi akun).
                </li>
                <li>
                  Menampilkan profil pemain, susunan tim (lineup), jadwal
                  pertandingan, dan statistik performa di dalam komunitas.
                </li>
                <li>
                  Mengirimkan pembaruan terkait jadwal pertandingan, perubahan
                  lokasi venue, atau keamanan akun.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-mono font-bold text-foreground">
                3. Penyimpanan &amp; Keamanan Data
              </h2>
              <p>
                Data Anda disimpan pada infrastruktur cloud terenkripsi
                (DigitalOcean Managed Database &amp; Object Storage CDN dengan
                protokol HTTPS/TLS). Kami tidak menjual, menyewakan, atau
                memperdagangkan data pribadi pengguna kepada pihak ketiga mana
                pun.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-mono font-bold text-foreground">
                4. Layanan Pihak Ketiga (Google OAuth)
              </h2>
              <p>
                Penggunaan informasi yang diterima dari Google API mematuhi{" "}
                <strong className="text-foreground">
                  Google API Services User Data Policy
                </strong>
                , termasuk persyaratan <em>Limited Use</em>. KastaBola hanya
                meminta akses profil dasar (email, nama, dan avatar) untuk
                keperluan pembuatan dan autentikasi akun.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-mono font-bold text-foreground">
                5. Hak Pengguna &amp; Penghapusan Data
              </h2>
              <p>
                Anda berhak memperbarui data profil kapan saja melalui halaman
                pengaturan akun, mencabut akses aplikasi dari pengaturan akun
                Google Anda, atau mengajukan permintaan penghapusan akun beserta
                seluruh data terkait melalui email ke{" "}
                <a
                  href="mailto:kastabola.id@gmail.com"
                  className="text-brand-volt hover:underline"
                >
                  kastabola.id@gmail.com
                </a>
                .
              </p>
            </section>
          </div>

          <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
            <span>&copy; {new Date().getFullYear()} KastaBola</span>
            <Link href="/terms" className="text-brand-volt hover:underline">
              Syarat &amp; Ketentuan &rarr;
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
