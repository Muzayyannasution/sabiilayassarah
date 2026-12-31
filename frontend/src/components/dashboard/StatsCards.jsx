function StatsCards({ stats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl">
      {/* Kartu 1: Total Santri */}
      <div className="relative bg-white rounded-2xl border-2 border-[#B9E96E] border-l-10 border-l-[#B9E96E] px-6 py-5 shadow-sm flex items-center justify-between overflow-hidden">
        {/* 3 titik dekoratif */}
        <div className="absolute top-3.5 right-4 flex gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#3A5F0B]" />
          <span className="w-2 h-2 rounded-full bg-[#3A5F0B]" />
          <span className="w-2 h-2 rounded-full bg-[#3A5F0B]" />
        </div>

        <div className="min-w-0 z-10">
          <p className="text-sm font-bold text-[#3A5F0B]">Total Santri</p>
          <p className="text-4xl font-extrabold text-[#2D4F07] mt-1 tabular-nums">
            {stats?.totalSantri ?? 0}
          </p>
          <span className="inline-block mt-3 px-3 py-1 rounded-full bg-[#DFF5B6] text-[#3A5F0B] text-xs font-semibold">
            Terdaftar aktif
          </span>
        </div>

        {/* Ilustrasi santri membaca */}
        <svg
          viewBox="0 0 100 100"
          className="w-24 h-24 text-[#3A5F0B] flex-none -mb-5 -mr-2"
          fill="currentColor"
        >
          <path d="M59 18c-8 0-14 6-14 14 0 3 .9 5.8 2.5 8.1l-2.3 1.2c-2.6 1.4-4.2 4.1-4.2 7v8l-15 6.5c-2.4 1-3.3 3.9-2 6.1L32 82c1.1 1.8 3.4 2.5 5.4 1.6l16.6-7.6h19l6.5 14H92L82 54c-1.5-5.4-6.4-9-12-9h-2.5l1.5-2.6c2.6-2.6 4.1-6.2 4.1-10.4 0-7.7-6.3-14-14.1-14zM24 58l23-8 7 15-21 9-9-16z" />
        </svg>
      </div>

      {/* Kartu 2: Setoran Bulan Ini */}
      <div className="relative bg-white rounded-2xl border-2 border-[#0E6A5B] border-l-10 border-l-[#0E6A5B] px-6 py-5 shadow-sm flex items-center justify-between overflow-hidden">
        {/* 3 titik dekoratif */}
        <div className="absolute top-3.5 right-4 flex gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#0E4D40]" />
          <span className="w-2 h-2 rounded-full bg-[#0E4D40]" />
          <span className="w-2 h-2 rounded-full bg-[#0E4D40]" />
        </div>

        <div className="min-w-0 z-10">
          <p className="text-sm font-bold text-[#0E594C]">Setoran Bulan Ini</p>
          <p className="text-4xl font-extrabold text-[#0E4D40] mt-1 tabular-nums">
            {stats?.totalBulanIni ?? 0}
          </p>
          <span className="inline-block mt-3 px-3 py-1 rounded-full bg-[#C7EAE3] text-[#0E4D40] text-xs font-semibold">
            Satu bulan ini
          </span>
        </div>

        {/* Ilustrasi Al-Qur'an terbuka di rehal */}
        <svg
          viewBox="0 0 100 100"
          className="w-24 h-24 text-[#0E594C] flex-none -mb-3 -mr-1"
          fill="currentColor"
        >
          <path d="M50 32c-8-7-21-9-34-5v32c13-4 26-2 34 5 8-7 21-9 34-5V27c-13-4-26-2-34 5zm-3 26c-7-4-16-6-26-4V31c9-2 19 0 26 5v22zm6 0V36c7-5 17-7 26-5v23c-10-2-19 0-26 4z" />
          <path d="M22 86l28-23 28 23h-9L50 70 31 86h-9z" />
        </svg>
      </div>
    </div>
  );
}

export default StatsCards;