import React, { useState, useMemo } from 'react';
import { KasusKekerasan, FilterKasusState } from '../types';
import {
  DAFTAR_KECAMATAN,
  DAFTAR_BENTUK_KEKERASAN,
  DAFTAR_STATUS_PENANGANAN,
  getBentukKekerasanStyle
} from '../data/nagekeoData';
import { exportCasesToCSV, exportBackupJSON } from '../services/storageService';
import { sanitizeInput } from '../services/securityService';
import {
  Search,
  Filter,
  Download,
  FileSpreadsheet,
  Eye,
  FileText,
  Trash2,
  Edit
} from 'lucide-react';

interface StatusTimelineStep {
  key: string;
  tanggal: string;
  label: string;
}

function inferStatusLabelFromNote(
  note: KasusKekerasan['riwayatPenanganan'][number],
  fallbackStatus: string
): string {
  if (note.statusLayanan) return note.statusLayanan;
  const text = `${note.tindakan || ''} ${note.hasilDanCatatan || ''}`.toLowerCase();

  if (text.includes('penerimaan laporan') || text.includes('pengaduan') || text.includes('didaftarkan')) {
    return 'Pengaduan Masuk';
  }
  if (text.includes('asesmen') || text.includes('identifikasi')) {
    return 'Asesmen & Identifikasi';
  }
  if (text.includes('visum') || text.includes('medis') || text.includes('rsud') || text.includes('puskesmas')) {
    return 'Pendampingan Medis / Visum';
  }
  if (text.includes('hukum') || text.includes('polres') || text.includes('kepolisian') || text.includes('bap')) {
    return 'Pendampingan Hukum & Kepolisian';
  }
  if (text.includes('konseling') || text.includes('psikolog') || text.includes('trauma')) {
    return 'Konseling Psikologis';
  }
  if (text.includes('rumah aman') || text.includes('shelter')) {
    return 'Rumah Aman / Shelter';
  }
  if (text.includes('mediasi') || text.includes('restoratif')) {
    return 'Mediasi / Restoratif';
  }
  if (text.includes('reintegrasi') || text.includes('pemulihan')) {
    return 'Reintegrasi & Pemulihan';
  }
  if (text.includes('selesai') || text.includes('tuntas') || text.includes('ditutup')) {
    return 'Kasus Selesai';
  }
  return note.tindakan?.trim() || fallbackStatus;
}

function buildStatusHistorySteps(item: KasusKekerasan): StatusTimelineStep[] {
  const rawNotes = Array.isArray(item.riwayatPenanganan) ? item.riwayatPenanganan : [];
  // riwayatPenanganan disimpan terbaru-di-awal; balik ke kronologis terlama -> terbaru, lalu urutkan tanggal naik
  const chronological = [...rawNotes].reverse().sort((a, b) =>
    (a.tanggal || '').localeCompare(b.tanggal || '')
  );

  const steps: StatusTimelineStep[] = [];
  for (let i = 0; i < chronological.length; i++) {
    const note = chronological[i];
    const tanggal = (note.tanggal || item.tanggalLapor || '-').slice(0, 10);
    const label = inferStatusLabelFromNote(note, item.statusPenanganan);
    const prev = steps[steps.length - 1];
    if (prev && prev.label === label) {
      // Pertahankan tanggal paling relevan jika label berturut-turut sama
      prev.tanggal = tanggal;
      continue;
    }
    steps.push({
      key: note.id || `${item.id}-step-${i}`,
      tanggal,
      label
    });
  }

  if (steps.length === 0) {
    const tglLapor = (item.tanggalLapor || '-').slice(0, 10);
    if (item.statusPenanganan && item.statusPenanganan !== 'Pengaduan Masuk') {
      steps.push({
        key: `${item.id}-awal`,
        tanggal: tglLapor,
        label: 'Pengaduan Masuk'
      });
    }
    steps.push({
      key: `${item.id}-akhir`,
      tanggal: tglLapor,
      label: item.statusPenanganan
    });
  } else if (
    item.statusPenanganan &&
    steps[steps.length - 1].label !== item.statusPenanganan
  ) {
    steps.push({
      key: `${item.id}-akhir`,
      tanggal: steps[steps.length - 1].tanggal || (item.tanggalLapor || '-').slice(0, 10),
      label: item.statusPenanganan
    });
  }

  return steps;
}

interface CaseListViewProps {
  cases: KasusKekerasan[];
  isAnonymized: boolean;
  initialSearchQuery?: string;
  onSelectCase: (c: KasusKekerasan) => void;
  onEditCase: (c: KasusKekerasan) => void;
  onDeleteCase: (id: string) => void;
  onPrintCase: (c: KasusKekerasan) => void;
  onOpenNewCase: () => void;
  isReadOnly?: boolean;
}

export const CaseListView: React.FC<CaseListViewProps> = ({
  cases,
  isAnonymized,
  initialSearchQuery = '',
  onSelectCase,
  onEditCase,
  onDeleteCase,
  onPrintCase,
  onOpenNewCase,
  isReadOnly = false
}) => {
  const [filters, setFilters] = useState<FilterKasusState>({
    searchQuery: initialSearchQuery || '',
    kecamatan: '',
    kategoriKorban: '',
    bentukKekerasan: '',
    statusPenanganan: '',
    tingkatUrgensi: '',
    tahun: '',
    bulan: ''
  });

  // Keep in sync if initialSearchQuery changes
  React.useEffect(() => {
    if (initialSearchQuery !== undefined) {
      setFilters((prev) => ({ ...prev, searchQuery: initialSearchQuery }));
    }
  }, [initialSearchQuery]);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Filter logic
  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      // Search query matches No. Reg, Nama Korban, Terlapor, Ringkasan, Desa, Petugas
      if (filters.searchQuery.trim()) {
        const query = sanitizeInput(filters.searchQuery).toLowerCase();
        const matchReg = c.nomorRegistrasi.toLowerCase().includes(query);
        const matchKorban =
          c.namaKorban.toLowerCase().includes(query) ||
          c.namaSamaran.toLowerCase().includes(query) ||
          (c.nikKorban && c.nikKorban.toLowerCase().includes(query)) ||
          (c.daftarKorban || []).some(
            (k) =>
              k.namaKorban.toLowerCase().includes(query) ||
              k.namaSamaran.toLowerCase().includes(query) ||
              (k.nikKorban && k.nikKorban.toLowerCase().includes(query))
          );
        const matchPelaku =
          c.namaPelaku.toLowerCase().includes(query) ||
          c.hubunganPelaku.toLowerCase().includes(query) ||
          (c.daftarPelaku || []).some(
            (p) =>
              p.namaPelaku.toLowerCase().includes(query) ||
              p.hubunganPelaku.toLowerCase().includes(query)
          );
        const matchDesa = c.desaKelurahanTKP.toLowerCase().includes(query);
        const matchKronologi = c.ringkasanKronologi.toLowerCase().includes(query);
        const matchPetugas =
          (c.petugasPendamping && c.petugasPendamping.toLowerCase().includes(query)) ||
          (c.petugasPolres && c.petugasPolres.toLowerCase().includes(query)) ||
          (c.tenagaMedis && c.tenagaMedis.toLowerCase().includes(query)) ||
          (c.adminSipelka && c.adminSipelka.toLowerCase().includes(query));

        if (!matchReg && !matchKorban && !matchPelaku && !matchDesa && !matchKronologi && !matchPetugas) {
          return false;
        }
      }

      // Kecamatan
      if (filters.kecamatan && c.kecamatanTKP !== filters.kecamatan) {
        return false;
      }

      // Kategori Korban
      if (
        filters.kategoriKorban &&
        c.kategoriKorban !== filters.kategoriKorban &&
        !(c.daftarKorban || []).some((k) => k.kategoriKorban === filters.kategoriKorban)
      ) {
        return false;
      }

      // Bentuk Kekerasan
      if (filters.bentukKekerasan && !c.bentukKekerasan.includes(filters.bentukKekerasan as any)) {
        return false;
      }

      // Status Penanganan
      if (filters.statusPenanganan && c.statusPenanganan !== filters.statusPenanganan) {
        return false;
      }

      // Tingkat Urgensi
      if (filters.tingkatUrgensi && c.tingkatUrgensi !== filters.tingkatUrgensi) {
        return false;
      }

      return true;
    });
  }, [cases, filters]);

  const handleResetFilters = () => {
    setFilters({
      searchQuery: '',
      kecamatan: '',
      kategoriKorban: '',
      bentukKekerasan: '',
      statusPenanganan: '',
      tingkatUrgensi: '',
      tahun: '',
      bulan: ''
    });
  };

  return (
    <div className="space-y-6">
      {isReadOnly && (
        <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl text-xs sm:text-sm text-amber-900 font-bold flex items-center gap-3 shadow-sm">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-pulse shrink-0" />
          <div>
            <span>Mode Pimpinan (Hanya Melihat - Read Only): Anda masuk sebagai Pimpinan / Kepala Bidang PPPA. Tindakan ubah data, hapus berkas, dan registrasi baru dinonaktifkan.</span>
          </div>
        </div>
      )}

      {/* 1. Colorful Official Header Banner (Biru Muda) */}
      <div className="bg-gradient-to-r from-sky-200 via-sky-100 to-blue-200 text-sky-950 p-6 sm:p-7 rounded-3xl border border-sky-300 shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-gradient-to-l from-white/50 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-400" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-sky-800 uppercase tracking-wider">
              <span>Buku Catatan Register Resmi</span>
              <span>·</span>
              <span className="text-blue-950">Dinas PMDP3A Kabupaten Nagekeo</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-sky-950 tracking-tight">
              Buku Register Kasus Kekerasan PPPA Nagekeo
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 font-medium max-w-2xl leading-relaxed">
              Daftar rekapitulasi perkara, administrasi berkas perkara terpadu, pemantauan riwayat intervensi korban, dan status rujukan hukum/medis se-Kabupaten Nagekeo.
            </p>

            <div className="flex items-center gap-2 pt-1 flex-wrap text-xs">
              <span className="bg-white/85 px-3 py-1 rounded-full font-bold text-sky-950 border border-sky-300 shadow-2xs">
                Total: {cases.length} Kasus
              </span>
              <span className="bg-amber-100 text-amber-900 px-3 py-1 rounded-full font-bold border border-amber-300 shadow-2xs">
                Aktif: {cases.filter((c) => c.statusPenanganan !== 'Kasus Selesai').length} Perkara
              </span>
              {isAnonymized && (
                <span className="bg-yellow-400 text-slate-950 px-3 py-1 rounded-full font-extrabold">
                  Mode Privasi Sensor Aktif
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              onClick={() => exportCasesToCSV(filteredCases, isAnonymized)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-sky-950 bg-white hover:bg-sky-50 border border-sky-300 rounded-xl transition-all shadow-xs"
              title="Download berkas tabel Excel/CSV"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Ekspor Excel (CSV)</span>
            </button>

            <button
              onClick={() => exportBackupJSON(cases)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-sky-950 bg-white/85 hover:bg-white border border-sky-300 rounded-xl transition-all shadow-xs"
              title="Cadangkan database lokal"
            >
              <Download className="w-4 h-4 text-sky-700" />
              <span>Backup JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Filter and Search Bar with Colorful Sky/Blue Gradient Background */}
      <div className="bg-gradient-to-r from-blue-50/90 via-sky-50/80 to-indigo-50/60 p-5 rounded-2xl border-2 border-blue-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-blue-500" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
              placeholder="Cari nomor registrasi, nama korban/terlapor, kronologi, desa..."
              className="w-full pl-9 pr-4 py-2.5 text-xs bg-white border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-900 placeholder:text-slate-400 shadow-xs"
            />
          </div>

          {/* Quick Filters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {/* Kecamatan */}
            <select
              value={filters.kecamatan}
              onChange={(e) => setFilters({ ...filters, kecamatan: e.target.value })}
              className="px-3 py-2 bg-white border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-800 text-xs font-semibold shadow-xs"
            >
              <option value="">Semua Kecamatan (7)</option>
              {DAFTAR_KECAMATAN.map((k) => (
                <option key={k.nama} value={k.nama}>
                  Kec. {k.nama}
                </option>
              ))}
            </select>

            {/* Kategori Korban */}
            <select
              value={filters.kategoriKorban}
              onChange={(e) => setFilters({ ...filters, kategoriKorban: e.target.value })}
              className="px-3 py-2 bg-white border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-800 text-xs font-semibold shadow-xs"
            >
              <option value="">Semua Korban</option>
              <option value="Perempuan Dewasa">Perempuan Dewasa</option>
              <option value="Anak Perempuan">Anak Perempuan</option>
              <option value="Anak Laki-Laki">Anak Laki-Laki</option>
              <option value="Disabilitas / Rentan">Disabilitas / Rentan</option>
            </select>

            {/* Bentuk Kekerasan */}
            <select
              value={filters.bentukKekerasan}
              onChange={(e) => setFilters({ ...filters, bentukKekerasan: e.target.value })}
              className="px-3 py-2 bg-white border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-800 text-xs font-semibold shadow-xs"
            >
              <option value="">Bentuk Kekerasan</option>
              {DAFTAR_BENTUK_KEKERASAN.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            {/* Status Penanganan */}
            <select
              value={filters.statusPenanganan}
              onChange={(e) => setFilters({ ...filters, statusPenanganan: e.target.value })}
              className="px-3 py-2 bg-white border border-blue-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 text-slate-800 text-xs font-semibold shadow-xs"
            >
              <option value="">Semua Status</option>
              {DAFTAR_STATUS_PENANGANAN.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {(filters.searchQuery ||
            filters.kecamatan ||
            filters.kategoriKorban ||
            filters.bentukKekerasan ||
            filters.statusPenanganan ||
            filters.tingkatUrgensi) && (
            <button
              onClick={handleResetFilters}
              className="px-3 py-2 text-xs font-bold text-blue-900 hover:text-white border border-blue-300 rounded-xl bg-white hover:bg-blue-800 transition-colors whitespace-nowrap shadow-xs"
            >
              Reset Filter
            </button>
          )}
        </div>

        {/* Counter indicator */}
        <div className="flex items-center justify-between text-xs text-blue-950 font-medium pt-1">
          <div>
            Menampilkan <strong className="font-bold text-blue-800 font-mono tabular-nums">{filteredCases.length}</strong> dari{' '}
            <strong className="font-bold text-blue-800 font-mono tabular-nums">{cases.length}</strong> total berkas perkara
          </div>
          {isAnonymized && (
            <div className="text-amber-900 bg-amber-100/90 px-2.5 py-0.5 rounded-md text-[11px] font-bold border border-amber-300">
              Sensor privasi nama korban aktif
            </div>
          )}
        </div>
      </div>

      {/* 3. Table Data Grid with Colorful Header and Row Styles */}
      <div className="bg-white rounded-2xl border-2 border-blue-200/90 overflow-hidden shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gradient-to-r from-sky-200 via-sky-100 to-blue-200 text-sky-950 border-b-2 border-sky-300 font-extrabold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4 text-sky-950">No. Registrasi & Tanggal</th>
                <th className="py-3.5 px-4 text-sky-950">Korban</th>
                <th className="py-3.5 px-4 text-sky-950">TKP / Wilayah</th>
                <th className="py-3.5 px-4 text-sky-950">Bentuk Kekerasan</th>
                <th className="py-3.5 px-4 text-sky-950">Pelaku / Hubungan</th>
                <th className="py-3.5 px-4 text-sky-950">Status Layanan & Urgensi</th>
                <th className="py-3.5 px-4 text-right text-sky-950">Aksi Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100">
              {filteredCases.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center">
                    <div className="max-w-sm mx-auto space-y-3">
                      <Filter className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="text-sm font-semibold text-slate-700">
                        Tidak ada data kasus yang cocok
                      </p>
                      <p className="text-xs text-slate-500">
                        Coba sesuaikan kata kunci pencarian atau bersihkan filter di atas.
                      </p>
                      <button
                        onClick={handleResetFilters}
                        className="px-3.5 py-1.5 text-xs font-semibold text-indigo-900 bg-indigo-50 rounded-lg hover:bg-indigo-100"
                      >
                        Bersihkan Semua Filter
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCases.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                    onClick={() => onSelectCase(item)}
                  >
                    {/* No. Registrasi & Tgl */}
                    <td className="py-3 px-4 align-top">
                      <div className="font-mono font-semibold text-slate-900 tabular-nums">
                        {item.nomorRegistrasi}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Tgl Lapor: {item.tanggalLapor}
                      </div>
                    </td>

                    {/* Korban */}
                    <td className="py-3 px-4 align-top">
                      {(() => {
                        const victimCount = item.jumlahKorban || item.daftarKorban?.length || 1;
                        return (
                          <>
                            <div className="font-semibold text-slate-900 flex flex-wrap items-center gap-1.5">
                              <span>{isAnonymized ? item.namaSamaran : item.namaKorban}</span>
                              {victimCount > 1 && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-purple-50 text-purple-800 border border-purple-200">
                                  {victimCount} Korban
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5 mt-0.5">
                              <span>{item.kategoriKorban}</span>
                              <span>·</span>
                              <span>{item.usiaKorban} Th</span>
                              {item.disabilitas && (
                                <>
                                  <span>·</span>
                                  <span className="text-amber-800 font-medium">Disabilitas</span>
                                </>
                              )}
                            </div>
                            {victimCount > 1 && (
                              <div className="text-[11px] text-purple-700 font-medium mt-0.5">
                                +{victimCount - 1} korban lainnya
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </td>

                    {/* TKP */}
                    <td className="py-3 px-4 align-top">
                      <div className="font-medium text-slate-800">
                        Kec. {item.kecamatanTKP}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {item.desaKelurahanTKP} ({item.tempatKejadian})
                      </div>
                    </td>

                    {/* Bentuk Kekerasan */}
                    <td className="py-3 px-4 align-top">
                      <div className="flex flex-wrap items-center gap-1">
                        {item.bentukKekerasan.slice(0, 2).map((b) => {
                          const style = getBentukKekerasanStyle(b);
                          return (
                            <span
                              key={b}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${style.badge}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dot}`} />
                              <span>{b}</span>
                            </span>
                          );
                        })}
                        {item.bentukKekerasan.length > 2 && (
                          <span className="text-slate-500 text-[11px] font-medium">
                            +{item.bentukKekerasan.length - 2} lainnya
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {item.ringkasanKronologi}
                      </div>
                    </td>

                    {/* Pelaku */}
                    <td className="py-3 px-4 align-top">
                      {(() => {
                        const perpCount = item.jumlahPelaku || item.daftarPelaku?.length || 1;
                        return (
                          <>
                            <div className="text-slate-800 font-medium flex flex-wrap items-center gap-1.5">
                              <span>{isAnonymized ? 'Terlapor' : item.namaPelaku}</span>
                              {perpCount > 1 && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                  {perpCount} Pelaku
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {item.hubunganPelaku}
                            </div>
                            {perpCount > 1 && (
                              <div className="text-[11px] text-amber-700 font-medium mt-0.5">
                                +{perpCount - 1} pelaku lainnya
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </td>

                    {/* Status Layanan & Urgensi (Riwayat Status Penanganan Kronologis hingga Status Akhir) */}
                    <td className="py-3 px-4 align-top min-w-[230px] max-w-[300px]">
                      {(() => {
                        const steps = buildStatusHistorySteps(item);
                        return (
                          <div className="space-y-0.5">
                            {steps.map((step, sIdx) => {
                              const isLast = sIdx === steps.length - 1;
                              return (
                                <div
                                  key={step.key}
                                  className="flex items-start gap-1.5 text-[11px] leading-snug"
                                >
                                  <span className="font-mono text-[10px] text-slate-500 shrink-0 tabular-nums mt-[1px]">
                                    {sIdx > 0 ? `- ${step.tanggal}` : step.tanggal}
                                  </span>
                                  <span
                                    className={
                                      isLast
                                        ? 'font-bold text-blue-950'
                                        : 'font-medium text-slate-600'
                                    }
                                  >
                                    {step.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}
                      <div className="text-[11px] mt-1.5">
                        <span
                          className={`font-semibold ${
                            item.tingkatUrgensi === 'Darurat'
                              ? 'text-rose-700'
                              : item.tingkatUrgensi === 'Tinggi'
                              ? 'text-amber-700'
                              : 'text-blue-700'
                          }`}
                        >
                          Urgensi: {item.tingkatUrgensi}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 font-medium flex items-center gap-1">
                        <span className="text-slate-400">Tim:</span>
                        <span className="truncate max-w-[180px] font-semibold text-slate-700" title={item.petugasPendamping}>
                          {item.petugasPendamping}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td
                      className="py-3 px-4 align-top text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectCase(item)}
                          className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded"
                          title="Buka Berkas Kasus"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={() => onEditCase(item)}
                            className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded"
                            title="Ubah Data Kasus"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onPrintCase(item)}
                          className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded"
                          title="Cetak Berita Acara Kasus"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        {!isReadOnly && (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus Kasus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Standar pelaporan mengacu pada Petunjuk Teknis SIMFONI PPA Kementerian PPPA RI.
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (() => {
        const itemToDelete = cases.find((c) => c.id === confirmDeleteId);
        return (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 border border-rose-200 shadow-2xl animate-fade-in">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Konfirmasi Hapus Berkas Kasus
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Penghapusan langsung dari Web & Google Sheet
                  </p>
                </div>
              </div>

              {itemToDelete && (
                <div className="bg-rose-50/70 p-3 rounded-xl border border-rose-200 text-xs space-y-1">
                  <div className="font-mono font-bold text-rose-950">
                    {itemToDelete.nomorRegistrasi}
                  </div>
                  <div className="text-rose-900 font-medium">
                    Korban: {isAnonymized ? itemToDelete.namaSamaran : itemToDelete.namaKorban} ({itemToDelete.usiaKorban} Th)
                    {(itemToDelete.jumlahKorban || itemToDelete.daftarKorban?.length || 1) > 1 &&
                      ` (+${(itemToDelete.jumlahKorban || itemToDelete.daftarKorban?.length || 1) - 1} korban lainnya)`}
                  </div>
                </div>
              )}

              <p className="text-xs text-slate-600 leading-relaxed">
                Apakah Anda yakin ingin menghapus data kasus ini? Baris data pada register web dan <strong>baris terkait di Google Sheet akan langsung terhapus</strong> tanpa menambah baris baru.
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (confirmDeleteId) {
                      onDeleteCase(confirmDeleteId);
                      setConfirmDeleteId(null);
                    }
                  }}
                  className="px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 rounded-xl shadow-md transition-all flex items-center gap-1.5"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Ya, Hapus Data</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
