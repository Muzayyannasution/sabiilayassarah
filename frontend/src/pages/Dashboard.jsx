import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/dashboard/Sidebar';
import StatsCards from '../components/dashboard/StatsCards';
import SetoranTable from '../components/dashboard/SetoranTable';
import SantriTable from '../components/dashboard/SantriTable';
import UsersTable from '../components/dashboard/UsersTable';
import SetoranModal from '../components/dashboard/SetoranModal';
import SantriModal from '../components/dashboard/SantriModal';
import UserModal from '../components/dashboard/UserModal';
import HafalanAwalModal from '../components/dashboard/HafalanAwalModal';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const ROLE_LABEL = {
  admin: 'Admin',
  ustaz: 'Ustaz',
  ortu: 'Orang Tua',
  santri: 'Santri',
};

const getTodayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const createInitialSetoranForm = () => ({
  santri_id: '',
  jenis_setoran: 'ziyadah',
  surah_id: '',
  ayat_mulai: '',
  ayat_selesai: '',
  catatan: '',
  tanggal_setoran: getTodayLocal(),
});

const INITIAL_SANTRI_FORM = {
  nama: '',
  nama_ortu: '',
  nomor_telepon: '',
  juz_awal: [],
};

const INITIAL_USER_FORM = {
  nama: '',
  email: '',
  password: '',
  role: 'ustaz',
  nomor_telepon: '',
};

function Dashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  })();

  const now = new Date();
  const [activeTab, setActiveTab] = useState('ringkasan');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [bulan, setBulan] = useState(now.getMonth() + 1);
  const [tahun, setTahun] = useState(now.getFullYear());

  const [stats, setStats] = useState({
    totalSantri: 0,
    totalBulanIni: 0,
    totalZiyadah: 0,
    totalMurajaah: 0,
  });
  const [setoran, setSetoran] = useState([]);
  const [santri, setSantri] = useState([]);
  const [surah, setSurah] = useState([]);
  const [users, setUsers] = useState([]);

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [showSetoranModal, setShowSetoranModal] = useState(false);
  const [showSantriModal, setShowSantriModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingSetoranId, setEditingSetoranId] = useState(null);
  const [editingHafalanSantri, setEditingHafalanSantri] = useState(null);

  const [setoranForm, setSetoranForm] = useState(createInitialSetoranForm);
  const [santriForm, setSantriForm] = useState(INITIAL_SANTRI_FORM);
  const [userForm, setUserForm] = useState(INITIAL_USER_FORM);

  const role = user?.role;
  const isAdmin = role === 'admin';
  const canManage = ['admin', 'ustaz'].includes(role);

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  }, [navigate]);

  const fetchAllData = useCallback(async () => {
    if (!token) {
      navigate('/login');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const requests = [
        fetch(`${API_URL}/setoran/stats`, { headers: authHeaders() }),
        fetch(`${API_URL}/setoran?bulan=${bulan}&tahun=${tahun}`, { headers: authHeaders() }),
        fetch(`${API_URL}/santri`, { headers: authHeaders() }),
        fetch(`${API_URL}/surah`, { headers: authHeaders() }),
      ];

      if (canManage) {
        requests.push(fetch(`${API_URL}/users`, { headers: authHeaders() }));
      }

      const responses = await Promise.all(requests);

      if (responses.some((r) => r.status === 401)) {
        handleLogout();
        return;
      }

      const [statsRes, setoranRes, santriRes, surahRes, usersRes] = responses;

      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
      if (setoranRes.ok) {
        const data = await setoranRes.json();
        setSetoran(data.setoran || []);
      }
      if (santriRes.ok) {
        const data = await santriRes.json();
        setSantri(data.santri || []);
      }
      if (surahRes.ok) {
        const data = await surahRes.json();
        setSurah(data.surah || []);
      }
      if (usersRes && usersRes.ok) {
        const data = await usersRes.json();
        setUsers(data.users || []);
      }
    } catch {
      setError('Gagal memuat data dari server. Pastikan backend aktif.');
    } finally {
      setLoading(false);
    }
  }, [token, bulan, tahun, canManage, authHeaders, handleLogout, navigate]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Export Excel
  const handleExportExcel = async () => {
    setError('');
    try {
      const res = await fetch(
        `${API_URL}/export/setoran?bulan=${bulan}&tahun=${tahun}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) {
        setError('Gagal mengunduh laporan Excel.');
        return;
      }
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Laporan-Hafalan-${tahun}-${String(bulan).padStart(2, '0')}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Gagal mengunduh laporan Excel.');
    }
  };

  // Buka / Tutup Modal Setoran
  const handleOpenAddSetoran = () => {
    setEditingSetoranId(null);
    setSetoranForm(createInitialSetoranForm());
    setShowSetoranModal(true);
  };

  const handleEditSetoran = (row) => {
    setEditingSetoranId(row.id);
    setSetoranForm({
      santri_id: row.santri_id || '',
      jenis_setoran: row.jenis_setoran || 'ziyadah',
      surah_id: row.surah_id ? String(row.surah_id) : '',
      ayat_mulai: row.ayat_mulai ?? '',
      ayat_selesai: row.ayat_selesai ?? '',
      catatan: row.catatan || '',
      tanggal_setoran: row.tanggal_setoran
        ? String(row.tanggal_setoran).slice(0, 10)
        : getTodayLocal(),
    });
    setShowSetoranModal(true);
  };

  const handleCloseSetoranModal = () => {
    setShowSetoranModal(false);
    setEditingSetoranId(null);
    setSetoranForm(createInitialSetoranForm());
  };

  // Simpan atau Edit Setoran
  const handleSubmitSetoran = async (e) => {
    e.preventDefault();
    if (Number(setoranForm.ayat_selesai) < Number(setoranForm.ayat_mulai)) {
      window.alert('Ayat selesai tidak boleh lebih kecil dari ayat mulai.');
      return;
    }

    setError('');
    const isEditing = Boolean(editingSetoranId);
    const url = isEditing
      ? `${API_URL}/setoran/${editingSetoranId}`
      : `${API_URL}/setoran`;

    try {
      const res = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          ...setoranForm,
          surah_id: Number(setoranForm.surah_id),
          ayat_mulai: Number(setoranForm.ayat_mulai),
          ayat_selesai: Number(setoranForm.ayat_selesai),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error || (isEditing ? 'Gagal memperbarui setoran.' : 'Gagal menyimpan setoran.');
        setError(msg);
        window.alert(msg);
        return;
      }

      handleCloseSetoranModal();
      await fetchAllData();
    } catch {
      const msg = isEditing ? 'Gagal memperbarui setoran.' : 'Gagal menyimpan setoran.';
      setError(msg);
      window.alert(msg);
    }
  };

  // Simpan Santri
  const handleSubmitSantri = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_URL}/santri`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(santriForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error || 'Gagal menambahkan santri.';
        setError(msg);
        window.alert(msg);
        return;
      }

      setShowSantriModal(false);
      setSantriForm(INITIAL_SANTRI_FORM);
      await fetchAllData();
    } catch {
      setError('Gagal menambahkan santri.');
      window.alert('Gagal menambahkan santri.');
    }
  };

  // Simpan Hafalan Awal Santri
  const handleSaveHafalanAwal = async (santriId, payload) => {
    setError('');
    try {
      const res = await fetch(`${API_URL}/santri/${santriId}/hafalan-awal`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error || 'Gagal menyimpan hafalan awal.';
        setError(msg);
        window.alert(msg);
        return false;
      }

      setEditingHafalanSantri(null);
      await fetchAllData();
      return true;
    } catch {
      setError('Gagal menyimpan hafalan awal.');
      return false;
    }
  };

  // Simpan User
  const handleSubmitUser = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(userForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error || 'Gagal menambahkan pengguna.';
        setError(msg);
        window.alert(msg);
        return;
      }

      setShowUserModal(false);
      setUserForm(INITIAL_USER_FORM);
      await fetchAllData();
    } catch {
      setError('Gagal menambahkan pengguna.');
      window.alert('Gagal menambahkan pengguna.');
    }
  };

  // Hapus Setoran
  const handleDeleteSetoran = async (id) => {
    if (!window.confirm('Yakin ingin menghapus data setoran ini?')) return false;
    try {
      const res = await fetch(`${API_URL}/setoran/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Gagal menghapus setoran.');
        return false;
      }
      await fetchAllData();
      return true;
    } catch {
      setError('Gagal menghapus setoran.');
      return false;
    }
  };

  // Hapus Santri
  const handleDeleteSantri = async (id) => {
    if (!window.confirm('Yakin ingin menghapus data santri ini?')) return;
    try {
      const res = await fetch(`${API_URL}/santri/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Gagal menghapus santri.');
        return;
      }
      await fetchAllData();
    } catch {
      setError('Gagal menghapus santri.');
    }
  };

  // Hapus User
  const handleDeleteUser = async (id) => {
    if (!window.confirm('Yakin ingin menghapus pengguna ini?')) return;
    try {
      const res = await fetch(`${API_URL}/users/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Gagal menghapus pengguna.');
        return;
      }
      await fetchAllData();
    } catch {
      setError('Gagal menghapus pengguna.');
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FAFBF8] text-slate-800">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      <main className="flex-1 min-w-0 flex flex-col">
        {/* Topbar khusus mobile */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 sticky top-0 z-10">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Buka menu"
            className="p-2 rounded-lg text-[#0E4D40] hover:bg-slate-100 cursor-pointer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="text-sm font-bold text-[#0E4D40]">Sabiilayassarah</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#E8F3F0] text-[#0E4D40] text-xs font-semibold capitalize">
            {ROLE_LABEL[role] || 'User'}
          </span>
        </div>

        {/* Konten Utama */}
        <div className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {error && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={() => setError('')}
                className="font-bold text-red-500 hover:text-red-700 cursor-pointer"
              >
                &times;
              </button>
            </div>
          )}

          {/* TAB: RINGKASAN */}
          {activeTab === 'ringkasan' && (
            <>
              <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#184B42]">
                    Ringkasan Setor Hafalan
                  </h1>
                  <p className="text-sm text-slate-600 mt-1.5">
                    Assalamualaikum, Ustadz/Ustadzah {user?.nama || 'Admin'} !
                  </p>
                </div>

                {canManage && (
                  <button
                    onClick={handleOpenAddSetoran}
                    className="self-start sm:self-auto px-5 py-2.5 rounded-xl bg-[#0E4D40] hover:bg-[#0A3A30] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
                  >
                    + Tambah Setoran
                  </button>
                )}
              </header>

              {loading ? (
                <div className="py-12 text-center text-slate-500 text-sm">
                  Memuat data dashboard...
                </div>
              ) : (
                <div className="space-y-6">
                  <StatsCards stats={stats} />
                  <SetoranTable
                    setoran={setoran}
                    onEdit={handleEditSetoran}
                    onDelete={handleDeleteSetoran}
                    onExport={handleExportExcel}
                    bulan={bulan}
                    setBulan={setBulan}
                    tahun={tahun}
                    setTahun={setTahun}
                    canEdit={canManage}
                  />
                </div>
              )}
            </>
          )}

          {/* TAB: DATA SANTRI */}
          {activeTab === 'santri' && (
            <>
              <header className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#184B42]">
                  Data Santri
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Kelola daftar santri aktif beserta total hafalan masing-masing santri.
                </p>
              </header>

              <SantriTable
                santriList={santri}
                canManage={canManage}
                onOpenModal={() => {
                  setSantriForm(INITIAL_SANTRI_FORM);
                  setShowSantriModal(true);
                }}
                onDeleteSantri={handleDeleteSantri}
                onManageHafalan={(s) => setEditingHafalanSantri(s)}
              />
            </>
          )}

          {/* TAB: KELOLA PENGGUNA */}
          {activeTab === 'users' && isAdmin && (
            <>
              <header className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#184B42]">
                  Kelola Pengguna
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  Atur akun admin, ustaz, dan orang tua.
                </p>
              </header>

              <UsersTable
                title="Daftar Pengguna"
                users={users}
                currentUserId={user?.id}
                isAdmin={isAdmin}
                roleLabel={ROLE_LABEL}
                onOpenModal={() => setShowUserModal(true)}
                onDeleteUser={handleDeleteUser}
              />
            </>
          )}
        </div>
      </main>

      {/* MODALS */}
      <SetoranModal
        show={showSetoranModal}
        onClose={handleCloseSetoranModal}
        onSubmit={handleSubmitSetoran}
        form={setoranForm}
        setForm={setSetoranForm}
        santriOnly={santri}
        surahList={surah}
        isEditing={Boolean(editingSetoranId)}
      />

      <SantriModal
        show={showSantriModal}
        onClose={() => setShowSantriModal(false)}
        onSubmit={handleSubmitSantri}
        form={santriForm}
        setForm={setSantriForm}
      />

      <UserModal
        show={showUserModal}
        onClose={() => setShowUserModal(false)}
        onSubmit={handleSubmitUser}
        form={userForm}
        setForm={setUserForm}
      />

      <HafalanAwalModal
        santri={editingHafalanSantri}
        surahList={surah}
        onClose={() => setEditingHafalanSantri(null)}
        onSave={handleSaveHafalanAwal}
      />
    </div>
  );
}

export default Dashboard;