function Footer() {
  return (
    <footer className="bg-[#354F49] text-slate-200 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
        <p>
          &copy; {new Date().getFullYear()}{' '}
          <span className="font-bold text-[#C5A375]">Sabiilayassarah Quran Learning</span>. All rights reserved.
        </p>
        <p className="text-slate-300">
          Medan Selayang, Kota Medan
        </p>
      </div>
    </footer>
  );
}

export default Footer;