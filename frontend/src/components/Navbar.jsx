import { useState } from 'react';
import { Link } from 'react-router-dom';

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo & Brand */}
        <Link to="/" className="flex items-center gap-3" onClick={() => setMenuOpen(false)}>
          <img
            src="/images/sabiilayassarah.jpg"
            alt="Logo Sabiilayassarah"
            className="w-11 h-11 object-contain rounded-lg border border-slate-200 p-0.5 bg-white"
          />
          <div className="leading-tight">
            <span className="block text-sm sm:text-base font-extrabold tracking-wide text-[#6A947E]">
              SABIILAYASSARAH
            </span>
            <span className="block text-xs sm:text-sm font-medium text-[#C5A375]">
              Quran Learning
            </span>
          </div>
        </Link>

        {/* Menu Navigasi Desktop */}
        <nav className="hidden md:flex items-center gap-12 text-sm font-semibold text-slate-800">
          <a href="#program" className="hover:text-[#6A947E] transition">Program</a>
          <a href="#pengajar" className="hover:text-[#6A947E] transition">Pengajar</a>
          <a href="#lokasi" className="hover:text-[#6A947E] transition">Lokasi</a>
        </nav>

        {/* Tombol Masuk (Desktop) */}
        <Link
          to="/login"
          className="hidden md:inline-block px-7 py-2 rounded-full bg-white border-2 border-[#7CA38E] text-[#6A947E] text-sm font-bold shadow-sm hover:bg-[#7CA38E] hover:text-white transition"
        >
          Masuk
        </Link>

        {/* Tombol Hamburger (HP) */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition cursor-pointer"
        >
          {menuOpen ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Dropdown Menu (HP) */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-6 py-4 space-y-3 shadow-md">
          <a
            href="#program"
            onClick={() => setMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-slate-800 hover:text-[#6A947E] transition"
          >
            Program
          </a>
          <a
            href="#pengajar"
            onClick={() => setMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-slate-800 hover:text-[#6A947E] transition"
          >
            Pengajar
          </a>
          <a
            href="#lokasi"
            onClick={() => setMenuOpen(false)}
            className="block py-2 text-sm font-semibold text-slate-800 hover:text-[#6A947E] transition"
          >
            Lokasi
          </a>
          <div className="pt-2 border-t border-slate-100">
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="block w-full text-center px-7 py-2.5 rounded-full bg-[#7CA38E] text-white text-sm font-bold shadow-sm hover:bg-[#5E876C] transition"
            >
              Masuk
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;