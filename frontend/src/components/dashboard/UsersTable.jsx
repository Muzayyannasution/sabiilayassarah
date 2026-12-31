function UsersTable({ title, users, currentUserId, isAdmin, roleLabel, onOpenModal, onDeleteUser }) {
  const getRoleBadge = (role) => {
    if (role === 'admin') return 'bg-[#DFF5B6] text-[#3A5F0B]';
    if (role === 'ustaz') return 'bg-[#CFECE1] text-[#175B43]';
    return 'bg-[#BFE0FA] text-[#1E5C8A]';
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-[#184B42]">{title}</h2>
        {isAdmin && (
          <button
            onClick={onOpenModal}
            className="px-4 py-2 rounded-xl bg-[#0E4D40] hover:bg-[#0A3A30] text-white text-xs font-bold shadow-xs transition cursor-pointer"
          >
            + Tambah Pengguna
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-[#E9ECEB] text-slate-700 text-xs font-bold border-y border-slate-200">
              <th className="px-6 py-3.5 border-r border-slate-200">Nama</th>
              <th className="px-6 py-3.5 border-r border-slate-200">Email</th>
              <th className="px-6 py-3.5 border-r border-slate-200 text-center">Role</th>
              <th className="px-6 py-3.5 border-r border-slate-200">No. Telepon</th>
              {isAdmin && <th className="px-6 py-3.5 text-center">Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={isAdmin ? 5 : 4} className="px-6 py-10 text-center text-slate-400 text-xs">
                  Belum ada data.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-b border-slate-100 hover:bg-[#F9FCFB] transition">
                  <td className="px-6 py-3.5 font-medium text-slate-800 border-r border-slate-100 whitespace-nowrap">
                    {u.nama}
                  </td>
                  <td className="px-6 py-3.5 text-slate-600 border-r border-slate-100">
                    {u.email}
                  </td>
                  <td className="px-6 py-3.5 text-center border-r border-slate-100">
                    <span className={`inline-block px-3.5 py-1 rounded-full text-xs font-semibold ${getRoleBadge(u.role)}`}>
                      {roleLabel[u.role] || u.role}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-slate-500 border-r border-slate-100">
                    {u.nomor_telepon || '-'}
                  </td>
                  {isAdmin && (
                    <td className="px-6 py-3.5 text-center">
                      {u.id !== currentUserId ? (
                        <button
                          onClick={() => onDeleteUser(u.id)}
                          className="px-3.5 py-1 rounded-full border border-red-200 bg-red-50 text-xs font-semibold text-red-600 hover:bg-red-100 transition cursor-pointer"
                        >
                          Hapus
                        </button>
                      ) : (
                        <span className="text-xs font-medium text-slate-400">Akun aktif</span>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default UsersTable;