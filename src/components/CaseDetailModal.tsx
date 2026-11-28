import React, { useRef, useState } from 'react';
import {
  KasusKekerasan,
  StatusPenanganan,
  CatatanPenanganan,
  PegawaiSIPELKA,
  FotoDokumentasiKegiatan
} from '../types';
import { DAFTAR_STATUS_PENANGANAN, getBentukKekerasanStyle } from '../data/nagekeoData';
import { compressDocumentationPhoto } from '../services/imageService';
import { isSafeImageDataUrl } from '../services/securityService';
import {
  X,
  Printer,
  Edit,
  Shield,
  User,
  Plus,
  CheckCircle,
  AlertTriangle,
  Users,
  Stethoscope,
  Gavel,
  Award,
  UserCheck,
  Trash2,
  Camera,
  Image as ImageIcon,
  ZoomIn
} from 'lucide-react';

interface CaseDetailModalProps {
  kasus: KasusKekerasan;
  isAnonymized: boolean;
  pegawaiList?: PegawaiSIPELKA[];
  onClose: () => void;
  onEdit: (c: KasusKekerasan) => void;
  onPrint: (c: KasusKekerasan) => void;
  onAddProgressNote: (
    caseId: string,
    note: Omit<CatatanPenanganan, 'id'>,
    newStatus?: StatusPenanganan
  ) => Promise<boolean> | void;
  onUpdateProgressNote?: (
    caseId: string,
    updatedNote: CatatanPenanganan,
    newStatus?: StatusPenanganan,
    customSuccessMessage?: string
  ) => Promise<boolean> | void;
  onDeleteProgressNote?: (
    caseId: string,
    noteId: string
  ) => Promise<boolean> | void;
  showToast?: (msg: string) => void;
  isReadOnly?: boolean;
}

export const CaseDetailModal: React.FC<CaseDetailModalProps> = ({
  kasus,
  isAnonymized,
  pegawaiList = [],
  onClose,
  onEdit,
  onPrint,
  onAddProgressNote,
  onUpdateProgressNote,
  onDeleteProgressNote,
  showToast,
  isReadOnly = false
}) => {
  const [activeTab, setActiveTab] = useState<'kronologi' | 'identitas' | 'riwayat'>('kronologi');
  const [showAddNoteForm, setShowAddNoteForm] = useState(false);

  const activeKadis =
    (kasus.kepalaDinasId ? pegawaiList.find((p) => p.id === kasus.kepalaDinasId) : undefined) ||
    pegawaiList.find((p) => p.kategori === 'Kepala Dinas' && p.status === 'Aktif') ||
    pegawaiList.find((p) => p.kategori === 'Kepala Dinas') ||
    pegawaiList.find((p) => p.jabatan?.toLowerCase().includes('kepala dinas')) ||
    (kasus.kepalaDinas ? pegawaiList.find((p) => p.nama === kasus.kepalaDinas) : undefined);

  const activeKabid =
    (kasus.kepalaBidangId ? pegawaiList.find((p) => p.id === kasus.kepalaBidangId) : undefined) ||
    pegawaiList.find((p) => p.kategori === 'Kepala Bidang' && p.status === 'Aktif') ||
    pegawaiList.find((p) => p.kategori === 'Kepala Bidang') ||
    pegawaiList.find((p) => p.nama === kasus.kepalaBidang);

  const activeAdmin =
    (kasus.adminSipelkaId ? pegawaiList.find((p) => p.id === kasus.adminSipelkaId) : undefined) ||
    pegawaiList.find((p) => p.kategori === 'Admin SIPELKA' && p.status === 'Aktif') ||
    pegawaiList.find((p) => p.kategori === 'Admin SIPELKA') ||
    pegawaiList.find((p) => p.nama === kasus.adminSipelka);

  const activePendamping =
    (kasus.petugasPendampingId ? pegawaiList.find((p) => p.id === kasus.petugasPendampingId) : undefined) ||
    pegawaiList.find((p) => p.nama === kasus.petugasPendamping);

  // Form state for adding progress note
  const [noteDate, setNoteDate] = useState(new Date().toISOString().slice(0, 10));
  const [noteOfficer, setNoteOfficer] = useState(kasus.petugasPendamping || 'Staf PPPA');
  const [noteAgency, setNoteAgency] = useState('UPTD PPA Dinas PMDP3A Nagekeo');
  const [noteOfficerId, setNoteOfficerId] = useState(kasus.petugasPendampingId || '');
  const [noteAction, setNoteAction] = useState('');
  const [noteResult, setNoteResult] = useState('');
  const [noteStatus, setNoteStatus] = useState<StatusPenanganan>(kasus.statusPenanganan);
  const [notePhotos, setNotePhotos] = useState<FotoDokumentasiKegiatan[]>([]);
  const [isSavingNote, setIsSavingNote] = useState(false);

  // Edit note inline state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState('');
  const [editOfficer, setEditOfficer] = useState('');
  const [editOfficerId, setEditOfficerId] = useState('');
  const [editAgency, setEditAgency] = useState('');
  const [editAction, setEditAction] = useState('');
  const [editResult, setEditResult] = useState('');
  const [editStatus, setEditStatus] = useState<StatusPenanganan>(kasus.statusPenanganan);
  const [editPhotos, setEditPhotos] = useState<FotoDokumentasiKegiatan[]>([]);

  // Delete confirmation & quick photo upload state
  const [confirmDeleteNoteId, setConfirmDeleteNoteId] = useState<string | null>(null);
  const [uploadingNoteId, setUploadingNoteId] = useState<string | null>(null);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    foto: FotoDokumentasiKegiatan;
    tindakan: string;
    tanggal: string;
  } | null>(null);

  const addPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const editPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const quickPhotoInputRef = useRef<HTMLInputElement | null>(null);
  const quickUploadTargetNoteRef = useRef<CatatanPenanganan | null>(null);

  const processSelectedFiles = async (files: FileList | null): Promise<FotoDokumentasiKegiatan[]> => {
    if (!files || files.length === 0) return [];
    setIsCompressingPhoto(true);
    const processed: FotoDokumentasiKegiatan[] = [];
    try {
      for (const file of Array.from(files)) {
        try {
          const compressed = await compressDocumentationPhoto(file);
          processed.push(compressed);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Gagal memproses foto dokumentasi.';
          showToast?.(msg);
        }
      }
    } finally {
      setIsCompressingPhoto(false);
    }
    return processed;
  };

  const handleAddFormPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPhotos = await processSelectedFiles(e.target.files);
    if (newPhotos.length > 0) {
      setNotePhotos((prev) => [...prev, ...newPhotos]);
    }
    e.target.value = '';
  };

  const handleEditFormPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPhotos = await processSelectedFiles(e.target.files);
    if (newPhotos.length > 0) {
      setEditPhotos((prev) => [...prev, ...newPhotos]);
    }
    e.target.value = '';
  };

  const triggerQuickUploadForNote = (catatan: CatatanPenanganan) => {
    quickUploadTargetNoteRef.current = catatan;
    quickPhotoInputRef.current?.click();
  };

  const handleQuickPhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetNote = quickUploadTargetNoteRef.current;
    const files = e.target.files;
    if (!targetNote || !files || files.length === 0 || !onUpdateProgressNote) {
      e.target.value = '';
      return;
    }

    setUploadingNoteId(targetNote.id);
    try {
      const newPhotos = await processSelectedFiles(files);
      if (newPhotos.length > 0) {
        const updatedNote: CatatanPenanganan = {
          ...targetNote,
          fotoDokumentasi: [...(targetNote.fotoDokumentasi || []), ...newPhotos]
        };
        await onUpdateProgressNote(
          kasus.id,
          updatedNote,
          kasus.statusPenanganan,
          `${newPhotos.length} foto dokumentasi berhasil ditambahkan pada kegiatan "${targetNote.tindakan}".`
        );
      }
    } finally {
      setUploadingNoteId(null);
      quickUploadTargetNoteRef.current = null;
      e.target.value = '';
    }
  };

  const handleRemoveCardPhoto = async (catatan: CatatanPenanganan, fotoId: string) => {
    if (!onUpdateProgressNote || isReadOnly) return;
    setUploadingNoteId(catatan.id);
    try {
      const nextFotos = (catatan.fotoDokumentasi || []).filter((f) => f.id !== fotoId);
      const updatedNote: CatatanPenanganan = {
        ...catatan,
        fotoDokumentasi: nextFotos.length > 0 ? nextFotos : undefined
      };
      await onUpdateProgressNote(
        kasus.id,
        updatedNote,
        kasus.statusPenanganan,
        'Foto dokumentasi berhasil dihapus.'
      );
    } finally {
      setUploadingNoteId(null);
    }
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteAction.trim() || !noteResult.trim() || isSavingNote) return;

    setIsSavingNote(true);
    try {
      const result = await onAddProgressNote(
        kasus.id,
        {
          tanggal: noteDate,
          petugas: noteOfficer,
          petugasId: noteOfficerId || undefined,
          instansi: noteAgency,
          tindakan: noteAction,
          hasilDanCatatan: noteResult,
          statusLayanan: noteStatus,
          fotoDokumentasi: notePhotos.length > 0 ? notePhotos : undefined
        },
        noteStatus
      );

      if (result !== false) {
        setNoteAction('');
        setNoteResult('');
        setNotePhotos([]);
        setShowAddNoteForm(false);
      }
    } finally {
      setIsSavingNote(false);
    }
  };

  const startEditingNote = (catatan: CatatanPenanganan) => {
    setShowAddNoteForm(false);
    setConfirmDeleteNoteId(null);
    setEditingNoteId(catatan.id);
    setEditDate(catatan.tanggal || new Date().toISOString().slice(0, 10));
    setEditOfficer(catatan.petugas || '');
    setEditOfficerId(catatan.petugasId || '');
    setEditAgency(catatan.instansi || 'UPTD PPA Dinas PMDP3A Nagekeo');
    setEditAction(catatan.tindakan || '');
    setEditResult(catatan.hasilDanCatatan || '');
    setEditStatus(catatan.statusLayanan || kasus.statusPenanganan);
    setEditPhotos(catatan.fotoDokumentasi || []);
  };

  const cancelEditingNote = () => {
    setEditingNoteId(null);
    setEditPhotos([]);
  };

  const handleSaveEditedNote = async (e: React.FormEvent, originalNote: CatatanPenanganan) => {
    e.preventDefault();
    if (!editAction.trim() || !editResult.trim() || !onUpdateProgressNote || isSavingNote) return;

    setIsSavingNote(true);
    try {
      const updatedNote: CatatanPenanganan = {
        ...originalNote,
        tanggal: editDate,
        petugas: editOfficer,
        petugasId: editOfficerId || undefined,
        instansi: editAgency,
        tindakan: editAction,
        hasilDanCatatan: editResult,
        statusLayanan: editStatus,
        fotoDokumentasi: editPhotos.length > 0 ? editPhotos : undefined
      };

      const isLatestNote = kasus.riwayatPenanganan?.[0]?.id === originalNote.id;
      const result = await onUpdateProgressNote(
        kasus.id,
        updatedNote,
        isLatestNote ? editStatus : kasus.statusPenanganan
      );
      if (result !== false) {
        setEditingNoteId(null);
        setEditPhotos([]);
      }
    } finally {
      setIsSavingNote(false);
    }
  };

  const handleConfirmDeleteNote = async (noteId: string) => {
    if (!onDeleteProgressNote || isSavingNote) return;
    setIsSavingNote(true);
    try {
      const result = await onDeleteProgressNote(kasus.id, noteId);
      if (result !== false) {
        setConfirmDeleteNoteId(null);
        if (editingNoteId === noteId) {
          setEditingNoteId(null);
        }
      }
    } finally {
      setIsSavingNote(false);
    }
  };

  const daftarKorbanList =
    kasus.daftarKorban && kasus.daftarKorban.length > 0
      ? kasus.daftarKorban
      : [
          {
            namaKorban: kasus.namaKorban,
            namaSamaran: kasus.namaSamaran,
            nikKorban: kasus.nikKorban,
            tempatLahirKorban: kasus.tempatLahirKorban,
            tanggalLahirKorban: kasus.tanggalLahirKorban,
            jenisKelaminKorban: kasus.jenisKelaminKorban,
            usiaKorban: kasus.usiaKorban,
            kategoriKorban: kasus.kategoriKorban,
            pendidikanKorban: kasus.pendidikanKorban,
            pekerjaanKorban: kasus.pekerjaanKorban,
            alamatKorban: kasus.alamatKorban,
            kecamatanKorban: kasus.kecamatanKorban,
            desaKelurahanKorban: kasus.desaKelurahanKorban,
            rtRwKorban: kasus.rtRwKorban,
            disabilitas: kasus.disabilitas,
            jenisDisabilitas: kasus.jenisDisabilitas
          }
        ];
  const jumlahKorban = kasus.jumlahKorban || daftarKorbanList.length;

  const daftarPelakuList =
    kasus.daftarPelaku && kasus.daftarPelaku.length > 0
      ? kasus.daftarPelaku
      : [
          {
            namaPelaku: kasus.namaPelaku,
            tempatLahirPelaku: kasus.tempatLahirPelaku,
            tanggalLahirPelaku: kasus.tanggalLahirPelaku,
            usiaPelaku: kasus.usiaPelaku,
            jenisKelaminPelaku: kasus.jenisKelaminPelaku,
            hubunganPelaku: kasus.hubunganPelaku,
            pekerjaanPelaku: kasus.pekerjaanPelaku,
            domisiliPelaku: kasus.domisiliPelaku
          }
        ];
  const jumlahPelaku = kasus.jumlahPelaku || daftarPelakuList.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Modal Top Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-800 bg-white px-2 py-0.5 rounded border border-slate-200 tabular-nums">
                {kasus.nomorRegistrasi}
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                  kasus.tingkatUrgensi === 'Darurat'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : kasus.tingkatUrgensi === 'Tinggi'
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                }`}
              >
                Urgensi: {kasus.tingkatUrgensi}
              </span>
              {jumlahKorban > 1 && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-purple-50 text-purple-800 border border-purple-200">
                  {jumlahKorban} Korban
                </span>
              )}
              {jumlahPelaku > 1 && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                  {jumlahPelaku} Pelaku
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              {isAnonymized ? kasus.namaSamaran : kasus.namaKorban}
              {jumlahKorban > 1 && (
                <span className="text-xs font-semibold text-purple-700 ml-2">
                  (+{jumlahKorban - 1} korban lainnya)
                </span>
              )}
            </h2>
            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2">
              <span>{kasus.kategoriKorban}</span>
              <span>·</span>
              <span>TKP: Kec. {kasus.kecamatanTKP}, {kasus.desaKelurahanTKP}</span>
              <span>·</span>
              <span>Tgl Lapor: {kasus.tanggalLapor}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onPrint(kasus)}
              className="p-2 text-slate-600 hover:text-indigo-900 hover:bg-white rounded-lg border border-slate-200 transition-colors"
              title="Cetak Berita Acara & Lembar Kasus"
            >
              <Printer className="w-4 h-4" />
            </button>
            {!isReadOnly && (
              <button
                onClick={() => onEdit(kasus)}
                className="p-2 text-slate-600 hover:text-indigo-900 hover:bg-white rounded-lg border border-slate-200 transition-colors"
                title="Ubah Berkas"
              >
                <Edit className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-4 px-6 border-b border-slate-200 bg-white text-xs font-semibold">
          <button
            onClick={() => setActiveTab('kronologi')}
            className={`py-3 border-b-2 transition-colors ${
              activeTab === 'kronologi'
                ? 'border-indigo-900 text-indigo-950'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Kronologi & Layanan
          </button>
          <button
            onClick={() => setActiveTab('identitas')}
            className={`py-3 border-b-2 transition-colors ${
              activeTab === 'identitas'
                ? 'border-indigo-900 text-indigo-950'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Data Lengkap Para Pihak
          </button>
          <button
            onClick={() => setActiveTab('riwayat')}
            className={`py-3 border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'riwayat'
                ? 'border-indigo-900 text-indigo-950'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>Riwayat Pendampingan</span>
            <span className="font-mono bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded text-[10px]">
              {kasus.riwayatPenanganan?.length || 0}
            </span>
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* TAB 1: Kronologi & Layanan */}
          {activeTab === 'kronologi' && (
            <div className="space-y-5">
              {/* Status banner */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Status Penanganan Saat Ini
                  </span>
                  <div className="text-sm font-bold text-indigo-950 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>{kasus.statusPenanganan}</span>
                  </div>
                </div>
                <div className="text-right sm:border-l sm:border-slate-200 sm:pl-4">
                  <span className="text-[11px] text-slate-500 block">Petugas Penanggung Jawab:</span>
                  <span className="font-semibold text-slate-800">{kasus.petugasPendamping}</span>
                </div>
              </div>

              {/* Tim Penanganan Terpadu (Synced Staff) */}
              <div className="bg-gradient-to-br from-white via-indigo-50/50 to-blue-50/60 p-4 rounded-xl border border-indigo-200 space-y-3">
                <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                  <h3 className="font-bold text-blue-950 flex items-center gap-1.5 text-xs">
                    <Users className="w-4 h-4 text-indigo-700" />
                    Tim Penanganan Terpadu & Petugas Terhubung
                  </h3>
                  <span className="text-[10px] font-bold text-indigo-800 bg-indigo-100 px-2 py-0.5 rounded">
                    SIPELKA Nagekeo
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <span className="text-[10px] font-bold text-blue-700 flex items-center gap-1 uppercase">
                      <Shield className="w-3 h-3" />
                      Admin Pencatat SIPELKA
                    </span>
                    <div className="font-semibold text-slate-900 mt-1">{activeAdmin?.nama || kasus.adminSipelka || 'Yohanes Sina, S.Sos'}</div>
                    <div className="text-[10px] font-mono text-slate-500">NIP. {activeAdmin?.nipOrIdentitas || '19880914 201101 1 008'}</div>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <span className="text-[10px] font-bold text-indigo-700 flex items-center gap-1 uppercase">
                      <UserCheck className="w-3 h-3" />
                      Pendamping Utama PPPA
                    </span>
                    <div className="font-semibold text-slate-900 mt-1">{activePendamping?.nama || kasus.petugasPendamping}</div>
                    <div className="text-[10px] font-mono text-slate-500">{activePendamping?.nipOrIdentitas ? `NIP. ${activePendamping.nipOrIdentitas}` : 'UPTD PPA Bidang PPPA'}</div>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <span className="text-[10px] font-bold text-teal-700 flex items-center gap-1 uppercase">
                      <Gavel className="w-3 h-3" />
                      Unit PPA Polres
                    </span>
                    <div className="font-semibold text-slate-900 mt-1">{kasus.petugasPolres || 'Belum ditugaskan'}</div>
                    <div className="text-[10px] text-slate-500">Polres Nagekeo</div>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <span className="text-[10px] font-bold text-emerald-700 flex items-center gap-1 uppercase">
                      <Stethoscope className="w-3 h-3" />
                      Tenaga Medis Visum
                    </span>
                    <div className="font-semibold text-slate-900 mt-1">{kasus.tenagaMedis || 'Belum ada rujukan visum'}</div>
                    <div className="text-[10px] text-slate-500">RSUD Aeramo / Puskesmas</div>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <span className="text-[10px] font-bold text-amber-700 flex items-center gap-1 uppercase">
                      <Award className="w-3 h-3" />
                      Kepala Bidang PPPA (Pengesah)
                    </span>
                    <div className="font-semibold text-slate-900 mt-1">{activeKabid?.nama || kasus.kepalaBidang || 'Dra. Bernadetha M. Soa, M.Si'}</div>
                    <div className="text-[10px] font-mono text-slate-500">NIP. {activeKabid?.nipOrIdentitas || '19740512 200212 2 004'}</div>
                  </div>

                  <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                    <span className="text-[10px] font-bold text-rose-700 flex items-center gap-1 uppercase">
                      <Award className="w-3 h-3" />
                      Kepala Dinas PMDP3A (Pengesah)
                    </span>
                    <div className="font-semibold text-slate-900 mt-1">{activeKadis?.nama || kasus.kepalaDinas || 'Drs. Gabriel M. Dhey, M.Si'}</div>
                    <div className="text-[10px] font-mono text-slate-500">NIP. {activeKadis?.nipOrIdentitas || '19690817 199803 1 009'}</div>
                  </div>
                </div>
              </div>

              {/* Bentuk Kekerasan */}
              <div>
                <h3 className="font-bold text-slate-900 mb-2">Bentuk Kekerasan Teridentifikasi:</h3>
                <div className="flex flex-wrap gap-2">
                  {kasus.bentukKekerasan.map((b) => {
                    const style = getBentukKekerasanStyle(b);
                    return (
                      <span
                        key={b}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-semibold text-xs ${style.badge}`}
                      >
                        <span className={`w-2 h-2 rounded-full shrink-0 ${style.dot}`} />
                        <span>{b}</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Kronologi */}
              <div>
                <h3 className="font-bold text-slate-900 mb-1.5">Ringkasan Kronologi Perkara:</h3>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 text-slate-800 leading-relaxed text-xs">
                  {kasus.ringkasanKronologi}
                </div>
              </div>

              {/* Layanan & Rekomendasi Rujukan */}
              <div>
                <h3 className="font-bold text-slate-900 mb-2">
                  Layanan Terpadu & Rujukan yang Dibutuhkan:
                </h3>
                <ul className="space-y-1.5">
                  {kasus.layananDibutuhkan.map((l) => (
                    <li
                      key={l}
                      className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border border-slate-100 text-slate-700"
                    >
                      <Shield className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
                      <span>{l}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Keterangan Tambahan */}
              {kasus.keteranganTambahan && (
                <div className="p-3 bg-amber-50/60 rounded-lg border border-amber-200 text-amber-900">
                  <span className="font-semibold block mb-0.5">Catatan Khusus Asesmen:</span>
                  <span>{kasus.keteranganTambahan}</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Identitas Lengkap Para Pihak */}
          {activeTab === 'identitas' && (
            <div className="space-y-6">
              {/* Data Pelapor */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <h3 className="font-bold text-slate-900 flex items-center gap-2 text-xs uppercase tracking-wide">
                  <User className="w-4 h-4 text-slate-600" />
                  Data Pihak Pelapor
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div>
                    <span className="text-slate-500">Nama Pelapor:</span>
                    <p className="font-semibold text-slate-800">{kasus.namaPelapor}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Hubungan dengan Korban:</span>
                    <p className="font-semibold text-slate-800">{kasus.hubunganPelaporDenganKorban}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Nomor Telepon:</span>
                    <p className="font-mono font-medium text-slate-800">{kasus.kontakPelapor || '-'}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Tanggal Pengaduan:</span>
                    <p className="font-medium text-slate-800">{kasus.tanggalLapor}</p>
                  </div>
                </div>
                {(() => {
                  const validComplaintPhotos = (kasus.fotoDokumentasiPengaduan || []).filter((f) =>
                    isSafeImageDataUrl(f.dataUrl)
                  );
                  if (validComplaintPhotos.length === 0) return null;
                  return (
                    <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                        <ImageIcon className="w-3.5 h-3.5 text-indigo-700" />
                        <span>Foto Dokumentasi Saat Pengaduan ({validComplaintPhotos.length} Foto)</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {validComplaintPhotos.map((foto) => (
                          <button
                            key={foto.id}
                            type="button"
                            onClick={() =>
                              setLightboxPhoto({
                                foto,
                                tindakan: 'Dokumentasi Penerimaan Pengaduan',
                                tanggal: kasus.tanggalLapor
                              })
                            }
                            className="relative group w-20 h-20 rounded-lg border border-slate-200 overflow-hidden bg-white shadow-xs focus:outline-none"
                            title={`Lihat ${foto.namaFile}`}
                          >
                            <img
                              src={foto.dataUrl}
                              alt={foto.namaFile}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <span className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                              <ZoomIn className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Data Korban */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2 text-xs uppercase tracking-wide">
                    <Shield className="w-4 h-4 text-indigo-600" />
                    Data Korban
                  </h3>
                  <span className="text-[11px] font-bold text-indigo-900 bg-indigo-100 border border-indigo-200 px-2.5 py-0.5 rounded-lg">
                    Jumlah Korban: {jumlahKorban} Orang
                  </span>
                </div>

                <div className="space-y-3">
                  {daftarKorbanList.map((kItem, idx) => (
                    <div
                      key={`detail-korban-${idx}`}
                      className="p-3.5 bg-white rounded-lg border border-slate-200 space-y-2"
                    >
                      {daftarKorbanList.length > 1 && (
                        <div className="text-[11px] font-bold text-indigo-900 border-b border-slate-100 pb-1.5">
                          Korban ke-{idx + 1}
                        </div>
                      )}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-0.5">
                        <div>
                          <span className="text-slate-500">Nama Lengkap / Resmi:</span>
                          <p className="font-semibold text-slate-900">
                            {isAnonymized ? kItem.namaSamaran : kItem.namaKorban}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">NIK:</span>
                          <p className="font-mono text-slate-800">
                            {isAnonymized ? '5316************' : kItem.nikKorban || '-'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">Tempat / Tanggal Lahir:</span>
                          <p className="font-medium text-slate-800">
                            {[kItem.tempatLahirKorban, kItem.tanggalLahirKorban].filter(Boolean).join(', ') || '-'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">Jenis Kelamin / Usia:</span>
                          <p className="font-semibold text-slate-800">
                            {kItem.jenisKelaminKorban} ({kItem.usiaKorban} Tahun)
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">Kategori:</span>
                          <p className="font-medium text-slate-800">{kItem.kategoriKorban}</p>
                        </div>
                        <div>
                          <span className="text-slate-500">Disabilitas:</span>
                          <p className="font-medium text-slate-800">
                            {kItem.disabilitas ? `Ya (${kItem.jenisDisabilitas || '-'})` : 'Tidak'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">Pendidikan / Pekerjaan:</span>
                          <p className="font-medium text-slate-800">
                            {kItem.pendidikanKorban || '-'} / {kItem.pekerjaanKorban || '-'}
                          </p>
                        </div>
                        <div className="col-span-2">
                          <span className="text-slate-500">Alamat Domisili:</span>
                          <p className="font-medium text-slate-800">
                            {kItem.alamatKorban || '-'}, Kec. {kItem.kecamatanKorban}, Kab. Nagekeo
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Data Terlapor / Pelaku */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2 text-xs uppercase tracking-wide">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Data Terlapor / Terduga Pelaku & TKP
                  </h3>
                  <span className="text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-200 px-2.5 py-0.5 rounded-lg">
                    Jumlah Pelaku: {jumlahPelaku} Orang
                  </span>
                </div>

                <div className="space-y-3">
                  {daftarPelakuList.map((pItem, idx) => (
                    <div
                      key={`detail-pelaku-${idx}`}
                      className="p-3.5 bg-white rounded-lg border border-slate-200 space-y-2"
                    >
                      {daftarPelakuList.length > 1 && (
                        <div className="text-[11px] font-bold text-amber-900 border-b border-slate-100 pb-1.5">
                          Terlapor / Pelaku ke-{idx + 1}
                        </div>
                      )}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pt-0.5">
                        <div>
                          <span className="text-slate-500">Nama Terlapor:</span>
                          <p className="font-semibold text-slate-800">
                            {isAnonymized ? 'Terlapor (' + pItem.hubunganPelaku + ')' : pItem.namaPelaku}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">Hubungan dengan Korban:</span>
                          <p className="font-semibold text-slate-800">{pItem.hubunganPelaku}</p>
                        </div>
                        <div>
                          <span className="text-slate-500">Jenis Kelamin:</span>
                          <p className="font-medium text-slate-800">{pItem.jenisKelaminPelaku || '-'}</p>
                        </div>
                        <div>
                          <span className="text-slate-500">Tempat / Tanggal Lahir Terlapor:</span>
                          <p className="font-medium text-slate-800">
                            {[pItem.tempatLahirPelaku, pItem.tanggalLahirPelaku].filter(Boolean).join(', ') || '-'}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-500">Usia Terlapor:</span>
                          <p className="text-slate-800">{pItem.usiaPelaku ? `${pItem.usiaPelaku} Tahun` : '-'}</p>
                        </div>
                        <div>
                          <span className="text-slate-500">Pekerjaan / Domisili:</span>
                          <p className="font-medium text-slate-800">
                            {[pItem.pekerjaanPelaku, pItem.domisiliPelaku].filter(Boolean).join(' · ') || '-'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Informasi TKP Kejadian */}
                <div className="p-3.5 bg-white rounded-lg border border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500">Tanggal Kejadian:</span>
                    <p className="font-medium text-slate-800">{kasus.tanggalKejadian}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Kecamatan & Desa TKP:</span>
                    <p className="font-medium text-slate-800">
                      Kec. {kasus.kecamatanTKP}, {kasus.desaKelurahanTKP}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500">Tempat Kejadian:</span>
                    <p className="font-medium text-slate-800">{kasus.tempatKejadian}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Riwayat Pendampingan & Tindakan */}
          {activeTab === 'riwayat' && (
            <div className="space-y-4">
              {/* Hidden file input for quick photo upload on any existing timeline card */}
              <input
                ref={quickPhotoInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleQuickPhotoFileChange}
                className="hidden"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900">Catatan Tindakan Pendampingan Kasus</h3>
                  <p className="text-slate-500 text-[11px]">
                    Rekam jejak setiap langkah penanganan medis, hukum, psikologis, mediasi, beserta foto dokumentasi kegiatan
                  </p>
                </div>
                {!isReadOnly && !showAddNoteForm && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNoteId(null);
                      setConfirmDeleteNoteId(null);
                      setShowAddNoteForm(true);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-900 hover:bg-indigo-950 text-white rounded-lg font-semibold text-xs shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Catatan Tindakan</span>
                  </button>
                )}
              </div>

              {/* Form Tambah Catatan */}
              {showAddNoteForm && (
                <form
                  onSubmit={handleSaveNote}
                  className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-200 space-y-3"
                >
                  <h4 className="font-bold text-indigo-950">Catat Tindakan Baru / Perkembangan Kasus</h4>
                  {pegawaiList.length > 0 && (
                    <div className="bg-white p-2.5 rounded-lg border border-indigo-200 space-y-1">
                      <label className="block text-indigo-950 font-bold text-[11px] flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Pilih Pegawai / Petugas SIPELKA Terdaftar:</span>
                      </label>
                      <select
                        value={noteOfficerId}
                        onChange={(e) => {
                          const selId = e.target.value;
                          const found = pegawaiList.find((p) => p.id === selId);
                          if (found) {
                            setNoteOfficer(found.nama);
                            setNoteAgency(found.instansi);
                            setNoteOfficerId(found.id);
                          }
                        }}
                        className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-xs font-semibold"
                      >
                        <option value="">-- Pilih Petugas yang Menangani Tindakan Ini --</option>
                        {pegawaiList.map((p) => (
                          <option key={p.id} value={p.id}>
                            [{p.kategori}] {p.nama} ({p.instansi})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Tanggal Tindakan</label>
                      <input
                        type="date"
                        value={noteDate}
                        onChange={(e) => setNoteDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Petugas / Pendamping</label>
                      <input
                        type="text"
                        value={noteOfficer}
                        onChange={(e) => setNoteOfficer(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Instansi Pelaksana</label>
                      <input
                        type="text"
                        value={noteAgency}
                        onChange={(e) => setNoteAgency(e.target.value)}
                        placeholder="UPTD PPA / RSUD Aeramo / Polres"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      Bentuk Tindakan / Intervensi
                    </label>
                    <input
                      type="text"
                      value={noteAction}
                      onChange={(e) => setNoteAction(e.target.value)}
                      placeholder="Contoh: Pendampingan Visum di RSUD Aeramo / Pemeriksaan BAP di Polres Nagekeo"
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">
                      Hasil & Catatan Perkembangan
                    </label>
                    <textarea
                      rows={2}
                      value={noteResult}
                      onChange={(e) => setNoteResult(e.target.value)}
                      placeholder="Uraikan hasil yang diperoleh dari tindakan tersebut..."
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs leading-relaxed"
                      required
                    />
                  </div>

                  {/* Upload Foto Dokumentasi pada Form Tambah */}
                  <div className="p-3 bg-white rounded-lg border border-dashed border-indigo-300 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-indigo-700" />
                          <span>Foto Dokumentasi Kegiatan (Opsional)</span>
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Foto akan otomatis dioptimalkan agar tersinkron ke Google Spreadsheet
                        </span>
                      </div>
                      <input
                        ref={addPhotoInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleAddFormPhotoChange}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={isCompressingPhoto}
                        onClick={() => addPhotoInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 rounded-lg font-semibold text-xs transition-colors"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>{isCompressingPhoto ? 'Memproses Foto...' : 'Upload Foto Dokumentasi'}</span>
                      </button>
                    </div>

                    {notePhotos.length > 0 && (
                      <div className="flex flex-wrap gap-2.5 pt-1">
                        {notePhotos.map(
                          (foto) =>
                            isSafeImageDataUrl(foto.dataUrl) && (
                              <div
                                key={foto.id}
                                className="relative group w-20 h-20 rounded-lg border border-slate-200 overflow-hidden bg-slate-100"
                              >
                                <img
                                  src={foto.dataUrl}
                                  alt={foto.namaFile}
                                  onClick={() =>
                                    setLightboxPhoto({
                                      foto,
                                      tindakan: noteAction || 'Dokumentasi Kegiatan Pendampingan',
                                      tanggal: noteDate
                                    })
                                  }
                                  className="w-full h-full object-cover cursor-pointer"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setNotePhotos((prev) => prev.filter((item) => item.id !== foto.id))
                                  }
                                  title="Hapus foto"
                                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow hover:bg-rose-700"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            )
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      <label className="text-slate-700 font-semibold whitespace-nowrap">
                        Perbarui Status Berkas:
                      </label>
                      <select
                        value={noteStatus}
                        onChange={(e) => setNoteStatus(e.target.value as StatusPenanganan)}
                        className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-semibold"
                      >
                        {DAFTAR_STATUS_PENANGANAN.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddNoteForm(false);
                          setNotePhotos([]);
                        }}
                        disabled={isSavingNote}
                        className="px-3 py-1.5 bg-white border border-slate-300 rounded text-slate-700 font-medium hover:bg-slate-50"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={isSavingNote || isCompressingPhoto}
                        className="px-4 py-1.5 bg-indigo-900 text-white rounded font-bold hover:bg-indigo-950 disabled:opacity-60"
                      >
                        {isSavingNote ? 'Menyimpan...' : 'Simpan Catatan'}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Timeline list */}
              <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {kasus.riwayatPenanganan && kasus.riwayatPenanganan.length > 0 ? (
                  kasus.riwayatPenanganan.map((catatan) => {
                    const isEditing = editingNoteId === catatan.id;
                    const isConfirmingDelete = confirmDeleteNoteId === catatan.id;
                    const isUploadingThis = uploadingNoteId === catatan.id;
                    const validPhotos = (catatan.fotoDokumentasi || []).filter((f) =>
                      isSafeImageDataUrl(f.dataUrl)
                    );

                    return (
                      <div key={catatan.id} className="relative space-y-1.5">
                        <div className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-indigo-900 ring-4 ring-white" />

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5 text-slate-500 text-[11px]">
                            <span className="font-semibold text-slate-800">{catatan.tanggal}</span>
                            <span>·</span>
                            <span className="font-medium text-indigo-950">{catatan.instansi}</span>
                            <span>·</span>
                            <span>Oleh: {catatan.petugas}</span>
                          </div>

                          {!isReadOnly && !isEditing && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isUploadingThis || isCompressingPhoto || isSavingNote}
                                onClick={() => triggerQuickUploadForNote(catatan)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 text-[11px] font-semibold transition-colors disabled:opacity-60"
                                title="Upload Foto Dokumentasi Kegiatan Ini"
                              >
                                <Camera className="w-3 h-3" />
                                <span>{isUploadingThis ? 'Mengunggah...' : 'Upload Foto'}</span>
                              </button>
                              <button
                                type="button"
                                disabled={isSavingNote || isUploadingThis}
                                onClick={() => startEditingNote(catatan)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-semibold transition-colors disabled:opacity-60"
                                title="Edit Catatan Tindakan"
                              >
                                <Edit className="w-3 h-3" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                disabled={isSavingNote || isUploadingThis}
                                onClick={() =>
                                  setConfirmDeleteNoteId(isConfirmingDelete ? null : catatan.id)
                                }
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-[11px] font-semibold transition-colors disabled:opacity-60"
                                title="Hapus Catatan Tindakan"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Inline Delete Confirmation */}
                        {isConfirmingDelete && !isReadOnly && (
                          <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-rose-900">
                              Hapus catatan tindakan pendampingan ini secara permanen?
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={isSavingNote}
                                onClick={() => setConfirmDeleteNoteId(null)}
                                className="px-2.5 py-1 bg-white border border-slate-300 rounded text-slate-700 font-medium hover:bg-slate-50"
                              >
                                Batal
                              </button>
                              <button
                                type="button"
                                disabled={isSavingNote}
                                onClick={() => handleConfirmDeleteNote(catatan.id)}
                                className="px-2.5 py-1 bg-rose-600 text-white rounded font-bold hover:bg-rose-700 disabled:opacity-60"
                              >
                                {isSavingNote ? 'Menghapus...' : 'Ya, Hapus'}
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Inline Edit Form or Normal View Card */}
                        {isEditing ? (
                          <form
                            onSubmit={(e) => handleSaveEditedNote(e, catatan)}
                            className="p-4 bg-amber-50/60 rounded-xl border border-amber-300 space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="font-bold text-amber-950 text-xs">
                                Edit Catatan Tindakan Pendampingan
                              </h4>
                              <button
                                type="button"
                                onClick={cancelEditingNote}
                                className="text-slate-500 hover:text-slate-700"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>

                            {pegawaiList.length > 0 && (
                              <div className="bg-white p-2 rounded-lg border border-amber-200 space-y-1">
                                <label className="block text-slate-700 font-bold text-[11px]">
                                  Ganti Petugas SIPELKA (Opsional):
                                </label>
                                <select
                                  value={editOfficerId}
                                  onChange={(e) => {
                                    const selId = e.target.value;
                                    const found = pegawaiList.find((p) => p.id === selId);
                                    if (found) {
                                      setEditOfficer(found.nama);
                                      setEditAgency(found.instansi);
                                      setEditOfficerId(found.id);
                                    } else {
                                      setEditOfficerId('');
                                    }
                                  }}
                                  className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-xs font-semibold"
                                >
                                  <option value="">-- Pertahankan / Pilih Petugas SIPELKA --</option>
                                  {pegawaiList.map((p) => (
                                    <option key={p.id} value={p.id}>
                                      [{p.kategori}] {p.nama} ({p.instansi})
                                    </option>
                                  ))}
                                </select>
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              <div>
                                <label className="block text-slate-700 font-semibold mb-1">
                                  Tanggal Tindakan
                                </label>
                                <input
                                  type="date"
                                  value={editDate}
                                  onChange={(e) => setEditDate(e.target.value)}
                                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs"
                                  required
                                />
                              </div>
                              <div>
                                <label className="block text-slate-700 font-semibold mb-1">
                                  Petugas / Pendamping
                                </label>
                                <input
                                  type="text"
                                  value={editOfficer}
                                  onChange={(e) => setEditOfficer(e.target.value)}
                                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs"
                                  required
                                />
                              </div>
                              <div>
                                <label className="block text-slate-700 font-semibold mb-1">
                                  Instansi Pelaksana
                                </label>
                                <input
                                  type="text"
                                  value={editAgency}
                                  onChange={(e) => setEditAgency(e.target.value)}
                                  className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs"
                                  required
                                />
                              </div>
                            </div>

                            <div>
                              <label className="block text-slate-700 font-semibold mb-1">
                                Bentuk Tindakan / Intervensi
                              </label>
                              <input
                                type="text"
                                value={editAction}
                                onChange={(e) => setEditAction(e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs"
                                required
                              />
                            </div>

                            <div>
                              <label className="block text-slate-700 font-semibold mb-1">
                                Hasil &amp; Catatan Perkembangan
                              </label>
                              <textarea
                                rows={2}
                                value={editResult}
                                onChange={(e) => setEditResult(e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs leading-relaxed"
                                required
                              />
                            </div>

                            {/* Photo management in edit mode */}
                            <div className="p-2.5 bg-white rounded-lg border border-dashed border-amber-300 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                                  <ImageIcon className="w-3.5 h-3.5 text-amber-700" />
                                  <span>Foto Dokumentasi ({editPhotos.length})</span>
                                </span>
                                <input
                                  ref={editPhotoInputRef}
                                  type="file"
                                  accept="image/*"
                                  multiple
                                  onChange={handleEditFormPhotoChange}
                                  className="hidden"
                                />
                                <button
                                  type="button"
                                  disabled={isCompressingPhoto}
                                  onClick={() => editPhotoInputRef.current?.click()}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded font-semibold text-[11px]"
                                >
                                  <Camera className="w-3.5 h-3.5" />
                                  <span>
                                    {isCompressingPhoto ? 'Memproses...' : 'Tambah Foto Dokumentasi'}
                                  </span>
                                </button>
                              </div>

                              {editPhotos.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {editPhotos.map(
                                    (foto) =>
                                      isSafeImageDataUrl(foto.dataUrl) && (
                                        <div
                                          key={foto.id}
                                          className="relative w-20 h-20 rounded-lg border border-slate-200 overflow-hidden bg-slate-100"
                                        >
                                          <img
                                            src={foto.dataUrl}
                                            alt={foto.namaFile}
                                            onClick={() =>
                                              setLightboxPhoto({
                                                foto,
                                                tindakan: editAction,
                                                tanggal: editDate
                                              })
                                            }
                                            className="w-full h-full object-cover cursor-pointer"
                                          />
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setEditPhotos((prev) =>
                                                prev.filter((item) => item.id !== foto.id)
                                              )
                                            }
                                            title="Hapus foto"
                                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow hover:bg-rose-700"
                                          >
                                            <X className="w-3 h-3" />
                                          </button>
                                        </div>
                                      )
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <div className="flex items-center gap-2">
                                <label className="text-slate-700 font-semibold whitespace-nowrap">
                                  Status Tahapan:
                                </label>
                                <select
                                  value={editStatus}
                                  onChange={(e) => setEditStatus(e.target.value as StatusPenanganan)}
                                  className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-semibold"
                                >
                                  {DAFTAR_STATUS_PENANGANAN.map((s) => (
                                    <option key={s} value={s}>
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isSavingNote}
                                  onClick={cancelEditingNote}
                                  className="px-3 py-1.5 bg-white border border-slate-300 rounded text-slate-700 font-medium hover:bg-slate-50"
                                >
                                  Batal
                                </button>
                                <button
                                  type="submit"
                                  disabled={isSavingNote || isCompressingPhoto}
                                  className="px-3.5 py-1.5 bg-indigo-900 text-white rounded font-bold hover:bg-indigo-950 disabled:opacity-60"
                                >
                                  {isSavingNote ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                              </div>
                            </div>
                          </form>
                        ) : (
                          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200/80 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="font-semibold text-slate-900">{catatan.tindakan}</p>
                              {catatan.statusLayanan && (
                                <span className="text-[10px] font-bold text-sky-900 bg-sky-100 border border-sky-200 px-2 py-0.5 rounded">
                                  {catatan.statusLayanan}
                                </span>
                              )}
                            </div>
                            <p className="text-slate-600 leading-relaxed">{catatan.hasilDanCatatan}</p>

                            {/* Documentation Photos Gallery */}
                            {validPhotos.length > 0 && (
                              <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                                  <ImageIcon className="w-3.5 h-3.5 text-indigo-700" />
                                  <span>Dokumentasi Kegiatan ({validPhotos.length} Foto)</span>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {validPhotos.map((foto) => (
                                    <div
                                      key={foto.id}
                                      className="relative group w-20 h-20 rounded-lg border border-slate-200 overflow-hidden bg-white shadow-xs"
                                    >
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setLightboxPhoto({
                                            foto,
                                            tindakan: catatan.tindakan,
                                            tanggal: catatan.tanggal
                                          })
                                        }
                                        className="w-full h-full block focus:outline-none"
                                        title={`Lihat ${foto.namaFile}`}
                                      >
                                        <img
                                          src={foto.dataUrl}
                                          alt={foto.namaFile}
                                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                        />
                                        <span className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                                          <ZoomIn className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </span>
                                      </button>
                                      {!isReadOnly && (
                                        <button
                                          type="button"
                                          disabled={isUploadingThis || isSavingNote}
                                          onClick={() => handleRemoveCardPhoto(catatan, foto.id)}
                                          title="Hapus foto dokumentasi ini"
                                          className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600/90 hover:bg-rose-700 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="p-4 bg-slate-50 rounded-lg text-slate-500 italic text-center">
                    Belum ada riwayat pendampingan yang dicatat.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Action Bar */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between gap-3">
          <button
            onClick={() => onPrint(kasus)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-950 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors shadow-xs"
          >
            <Printer className="w-4 h-4 text-indigo-700" />
            <span>Cetak Berita Acara (Kop Surat Pemkab)</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-white bg-slate-800 rounded-lg hover:bg-slate-900 transition-colors"
          >
            Tutup Berkas
          </button>
        </div>
      </div>

      {/* In-modal Photo Lightbox Preview */}
      {lightboxPhoto && isSafeImageDataUrl(lightboxPhoto.foto.dataUrl) && (
        <div
          className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{lightboxPhoto.tindakan}</p>
                <p className="text-[11px] text-slate-500">
                  {lightboxPhoto.tanggal} · {lightboxPhoto.foto.namaFile}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-900 flex items-center justify-center max-h-[75vh]">
              <img
                src={lightboxPhoto.foto.dataUrl}
                alt={lightboxPhoto.foto.namaFile}
                className="max-w-full max-h-[68vh] object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
