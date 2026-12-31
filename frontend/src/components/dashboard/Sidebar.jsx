function Sidebar({ activeTab, setActiveTab, user, onLogout, isOpen, setIsOpen }) {
  const menuItems = [
    { id: 'ringkasan', label: 'Ringkasan' },
    { id: 'santri', label: 'Data Santri' },
    ...(user?.role === 'admin' ? [{ id: 'users', label: 'Kelola Pengguna' }] : []),
  ];

  return (
    <>
      {/* Overlay mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-60 bg-[#0E4D40] text-white flex flex-col justify-between transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Logo */}
          <div className="px-5 pt-7 pb-6 flex flex-col items-center text-center border-b border-white/10">
            <div className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-md overflow-hidden mb-3">
              <img
                src="/images/sabiilayassarah.jpg"
                alt="Logo Sabiilayassarah"
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
            <h2 className="text-sm font-bold tracking-widest uppercase text-white">
              Sabiilayassarah
            </h2>
            <p className="text-[11px] tracking-wider text-emerald-100/80 uppercase mt-0.5">
              Quran Learning
            </p>
          </div>

          {/* Menu */}
          <nav className="px-3 py-5 space-y-1.5">
            {menuItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-white/15 text-white border-l-4 border-[#A3D977]'
                      : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tombol Keluar */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-red-500/80 text-white text-sm font-semibold transition cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
            </svg>
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;