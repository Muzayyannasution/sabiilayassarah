import { useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function Home() {
  const heroImages = [
    '/images/img1.jpeg',
    '/images/img2.jpeg',
    '/images/img3.jpeg',
    '/images/img4.jpeg',
    '/images/img5.jpeg',
  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? heroImages.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === heroImages.length - 1 ? 0 : prev + 1));
  };

  const benefits = [
    "Meningkatkan kelancaran membaca Al-Qur'an",
    "Menghafal Al Qur'an dengan tajwid yang benar",
    "Mendengar Kisah Kehidupan Sahabat Nabi Saw",
    "Mengamalkan adab-adab sunnah sehari hari",
    "Website pantau progres hafalan dan Sertifikat mutqin"
  ];

  return (
    <div className="min-h-screen bg-[#FAFBF9] text-slate-800 font-sans selection:bg-[#739E82] selection:text-white">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden bg-linear-to-br from-white via-[#F7FAF7] to-[#DFECE0] py-14 md:py-20">
        <div className="pointer-events-none absolute -top-12 -right-12 w-72 h-72 rotate-45 border border-[#7CA38E]/20 bg-[#CFE2D2]/30"></div>
        <div className="pointer-events-none absolute top-16 -right-20 w-72 h-72 rotate-45 border border-[#7CA38E]/20"></div>

        <div className="relative max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold leading-tight text-slate-900">
              Langkah Mudah Mencetak{' '}
              <span className="block text-[#C5A375] mt-1">
                Generasi Penjaga Al-Qur'an
              </span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              <strong className="text-slate-800 font-semibold">Sabiilayassarah Qur'an Learning</strong> hadir sebagai tempat belajar mengaji dan menghafal Al-Qur'an <strong className="text-slate-800 font-semibold">di Medan</strong> yang nyaman dan terstruktur. Kini, pantau perkembangan hafalan ananda tercinta kapan saja dan dari mana saja secara digital.
            </p>

            <div className="pt-3 flex justify-center lg:pr-12">
              <a
                href="https://wa.me/6289509432561"
                target="_blank"
                rel="noreferrer"
                className="px-10 py-3 rounded-full bg-white border-2 border-[#7CA38E] text-[#6A947E] hover:bg-[#F2F7F4] text-sm font-bold shadow-md shadow-slate-200/80 transition"
              >
                Tanya kami
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden shadow-lg aspect-4/3 bg-slate-200">
              <img
                src={heroImages[currentSlide]}
                alt="Kegiatan Santri Sabiilayassarah"
                className="w-full h-full object-cover transition-all duration-500"
              />
              <button
                onClick={prevSlide}
                aria-label="Sebelumnya"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#7CA38E]/90 hover:bg-[#5E876C] text-white flex items-center justify-center shadow-md transition cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={nextSlide}
                aria-label="Selanjutnya"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#7CA38E]/90 hover:bg-[#5E876C] text-white flex items-center justify-center shadow-md transition cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* PENGAJAR & BENEFIT */}
      <section id="pengajar" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <h2 className="text-3xl font-extrabold text-slate-900">Pengajar</h2>
            <p className="text-lg font-bold text-slate-800 mt-1 mb-5">
              Ustadz Fakhrin Muhammad
            </p>
            <div className="relative rounded-2xl overflow-hidden bg-[#354F49] shadow-lg">
              <img
                src="images/ustdfahrin.jpg"
                alt="Ustadz Fakhrin Muhammad"
                className="w-full h-95 object-cover object-top"
              />
              <div className="p-4">
                <div className="bg-white/95 backdrop-blur-xs rounded-xl p-4 shadow-md text-xs sm:text-sm text-slate-700 leading-relaxed">
                  Berpengalaman <strong className="text-slate-900">lebih dari 5 tahun</strong> membimbing tahsin dan tahfidz anak. Memiliki sanad bacaan Al-Qur'an serta menggunakan pendekatan belajar yang sabar, ramah, dan interaktif agar anak tidak mudah bosan saat menghafal.
                </div>
              </div>
            </div>
          </div>

          <div id="program" className="lg:col-span-7 lg:pt-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#739E82] mb-2">
              <span className="w-2 h-2 rounded-full bg-[#739E82]"></span>
              <span>Mengapa harus memilih Sabiilayassarah?</span>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900">
              Benefit yang diperoleh
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2 mb-8">
              Jika Anda mencari tempat mengaji yang tepat untuk anak Anda, di sini mereka akan belajar:
            </p>
            <div className="space-y-4">
              {benefits.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 p-3 rounded-2xl bg-[#FAFBF9] border border-slate-100 hover:border-[#739E82]/40 transition"
                >
                  <div className="w-11 h-11 rounded-full bg-[#354F49] text-white flex-none flex items-center justify-center shadow-xs">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-sm sm:text-base font-medium text-slate-800">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* LOKASI */}
      <section id="lokasi" className="py-16 bg-[#F4F7F5]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-[#354F49] text-white rounded-3xl p-6 sm:p-8 shadow-md">
            <h3 className="text-xl sm:text-2xl font-bold text-center mb-5">Lokasi</h3>
            <div className="w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-slate-200 border-2 border-white/20">
              <iframe
                title="Lokasi Sabiilayassarah Medan"
                src="https://www.google.com/maps?q=Gg.+Masjid+No.18B,+Tj.+Rejo,+Kec.+Medan+Sunggal,+Kota+Medan,+Sumatera+Utara+20122&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
            <p className="text-xs sm:text-sm text-slate-100 mt-5 text-center leading-relaxed">
              <strong className="font-bold text-white">Alamat:</strong> Gg. Masjid No.18B, Tj. Rejo, Kec. Medan Sunggal, Kota Medan, Sumatera Utara 20122
            </p>
            <div className="mt-4 flex justify-center">
              <a
                href="https://maps.app.goo.gl/hcNbA1uhZQ7rjyGt7"
                target="_blank"
                rel="noreferrer"
                className="px-6 py-2 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/25 transition"
              >
                Buka di Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Home;