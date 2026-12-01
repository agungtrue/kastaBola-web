import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan | KastaBola",
  description:
    "Syarat dan Ketentuan penggunaan platform komunitas sepak bola dan mini soccer KastaBola.",
};

export default function TermsPage() {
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
              SYARAT &amp; KETENTUAN LAYANAN
            </h1>
            <p className="text-xs font-mono text-muted-foreground">
              Terakhir diperbarui: 1 Desember 2026 &bull; KastaBola
              (kastabola.id)
            </p>
          </div>

          <div className="bg-subcard border border-border-main rounded-2xl p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
            <section className="space-y-2">
              <h2 className="text-base font-mono font-bold text-foreground">
                1. Penerimaan Ketentuan
              </h2>
              <p>
                Dengan mengakses atau menggunakan platform{" "}
                <strong className="text-foreground">KastaBola</strong> (
                <span className="text-foreground">https://kastabola.id</span>),
                Anda setuju untuk terikat oleh Syarat dan Ketentuan ini. Jika
                Anda tidak menyetujui salah satu bagian dari ketentuan ini,
                mohon untuk tidak menggunakan layanan kami.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-mono font-bold text-foreground">
                2. Pendaftaran &amp; Keamanan Akun
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  Pengguna dapat mendaftar menggunakan alamat email aktif atau
                  melalui layanan autentikasi Google OAuth.
                </li>
                <li>
                  Anda bertanggung jawab penuh menjaga kerahasiaan kredensial
                  akun serta keakuratan informasi profil pemain (seperti nama,
                  nickname, dan posisi bermain).
                </li>
                <li>
                  Dilarang membuat akun palsu, menyamar sebagai pemain atau klub
                  lain, maupun menyalahgunakan sistem peringkat dan statistik.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-mono font-bold text-foreground">
                3. Penyelenggaraan Pertandingan &amp; Etika Fair Play
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  KastaBola menyediakan fitur pengelolaan jadwal pertandingan
                  (Open Match, Fun Game, Sparing, Trofeo, dan Mini League),
                  manajemen roster tim, serta pencatatan statistik pertandingan.
                </li>
                <li>
                  Peserta yang mendaftar pada suatu slot pertandingan wajib
                  mematuhi aturan lapangan, jadwal kehadiran, dan ketentuan
                  biaya patungan/lapangan yang ditetapkan oleh penyelenggara
                  event.
                </li>
                <li>
                  Segala bentuk tindakan kekerasan, ujaran kebencian, atau
                  pelanggaran sportivitas berat di dalam maupun di luar lapangan
                  dapat mengakibatkan pembekuan atau penghapusan akun secara
                  permanen.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-mono font-bold text-foreground">
                4. Konten Pengguna &amp; Hak Kekayaan Intelektual
              </h2>
              <p>
                Seluruh elemen antarmuka, kode sumber, merek dagang, dan logo{" "}
                <strong className="text-foreground">KastaBola</strong> adalah
                hak milik KastaBola. Pengguna tetap memegang hak atas logo klub,
                foto, atau media yang diunggah ke platform, serta memberikan
                izin non-eksklusif kepada KastaBola untuk menampilkannya dalam
                ekosistem layanan.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-mono font-bold text-foreground">
                5. Batasan Tanggung Jawab
              </h2>
              <p>
                KastaBola bertindak sebagai platform manajemen komunitas dan
                pertandingan. Risiko cedera fisik selama aktivitas olahraga di
                lapangan merupakan tanggung jawab masing-masing peserta dan
                penyelenggara pertandingan terkait.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-mono font-bold text-foreground">
                6. Kontak
              </h2>
              <p>
                Pertanyaan mengenai Syarat dan Ketentuan ini dapat dikirimkan
                melalui email ke{" "}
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
            <Link href="/privacy" className="text-brand-volt hover:underline">
              Kebijakan Privasi &rarr;
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
