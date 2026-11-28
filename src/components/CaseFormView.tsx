import React, { useState, useEffect, useRef } from 'react';
import {
  KasusKekerasan,
  KecamatanNagekeo,
  BentukKekerasan,
  TingkatUrgensi,
  StatusPenanganan,
  TempatKejadian,
  HubunganPelaku,
  PegawaiSIPELKA,
  DataKorbanItem,
  DataPelakuItem,
  KategoriKorban,
  FotoDokumentasiKegiatan
} from '../types';
import {
  DAFTAR_KECAMATAN,
  DAFTAR_BENTUK_KEKERASAN,
  DAFTAR_STATUS_PENANGANAN,
  getBentukKekerasanStyle
} from '../data/nagekeoData';
import { generateRegistrationNumber } from '../services/storageService';
import { sanitizeObjectData, detectSecurityThreat, isSafeImageDataUrl } from '../services/securityService';
import { compressDocumentationPhoto } from '../services/imageService';
import {
  ArrowLeft,
  Save,
  Check,
  AlertCircle,
  Shield,
  UserCheck,
  Gavel,
  Stethoscope,
  Award,
  Users,
  BookOpen,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Camera,
  Image as ImageIcon,
  X,
  ZoomIn
} from 'lucide-react';
import formBgBiruImg from '../assets/images/form_ibu_anak_biru_1794804190809.jpg';
import formBgIndigoImg from '../assets/images/form_ibu_anak_indigo_1794804190861.jpg';
import formBgEmasImg from '../assets/images/form_ibu_anak_emas_1794804192901.jpg';
import formBgHijauImg from '../assets/images/form_ibu_anak_hijau_1794804193174.jpg';
import formBgPelangiImg from '../assets/images/form_ibu_anak_pelangi_1794804192967.jpg';

interface CaseFormViewProps {
  initialCase?: KasusKekerasan | null;
  allCases: KasusKekerasan[];
  pegawaiList: PegawaiSIPELKA[];
  onSaveCase: (savedCase: KasusKekerasan) => void;
  onCancel: () => void;
  onOpenGuide?: () => void;
  isReadOnly?: boolean;
}

const TEMPAT_KEJADIAN_PRESET_OPTIONS = [
  'Rumah Tangga (KDRT)',
  'Lingkungan Tempat Tinggal / Desa',
  'Sekolah / Satuan Pendidikan',
  'Tempat Kerja',
  'Fasilitas Umum / Jalan',
  'Media Daring / Siber',
  'Lainnya'
] as const;

const HUBUNGAN_PELAPOR_PRESET_OPTIONS = [
  'Korban Langsung',
  'Orang Tua / Ibu / Ayah Kandung',
  'Keluarga / Saudara Dekat',
  'Suami / Istri / Pasangan',
  'Tetangga / Masyarakat',
  'Kader Desa / Posyandu',
  'Pemerintah Desa / Aparat',
  'Tenaga Pendidik / Guru',
  'Tenaga Kesehatan / Medis',
  'Kepolisian / Bhabinkamtibmas',
  'Lainnya'
] as const;

const PENDIDIKAN_PRESET_OPTIONS = [
  'Tidak Sekolah',
  'TK',
  'SD',
  'SMP',
  'SMA',
  'D3',
  'SI',
  'Lainnya'
] as const;

const HUBUNGAN_PELAKU_PRESET_OPTIONS = [
  'Suami / Pasangan',
  'Orang Tua / Wali',
  'Saudara / Keluarga Dekat',
  'Tetangga',
  'Teman / Pacar',
  'Tenaga Pendidik / Guru',
  'Majikan / Atasan',
  'Orang Tidak Dikenal',
  'Lainnya'
] as const;

function calculateAgeFromBirthDate(birthDateStr: string): number | null {
  if (!birthDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(birthDateStr)) return null;
  const birth = new Date(birthDateStr + 'T00:00:00');
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return age >= 0 && age <= 120 ? age : null;
}

const LAYANAN_OPTIONS = [
  'Visum et Repertum (RSUD Aeramo Mbay)',
  'Pendampingan LP & BAP ke Unit PPA Polres Nagekeo',
  'Konseling & Trauma Healing Psikologis',
  'Penempatan di Rumah Aman / Shelter',
  'Mediasi & Restorasi Keluarga',
  'Reintegrasi Sosial & Bantuan Administrasi Dukcapil',
  'Bantuan Hukum / Pengacara Pro Bono'
];

interface KorbanFormEntry extends DataKorbanItem {
  isCustomPendidikan: boolean;
  customPendidikan: string;
  autoSamaran: boolean;
}

interface PelakuFormEntry extends DataPelakuItem {
  isCustomHubunganPelaku: boolean;
  customHubunganPelaku: string;
}

function buildAutoSamaran(nama: string, usia: number, jk: 'Perempuan' | 'Laki-laki'): string {
  const parts = nama.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  const initials = parts.map((p) => p[0]?.toUpperCase()).join('');
  const prefix = usia < 18 ? 'An.' : jk === 'Perempuan' ? 'Ny./Nn.' : 'Tn.';
  return `${prefix} ${initials} (${usia || ''} th)`;
}

function createEmptyKorbanEntry(): KorbanFormEntry {
  return {
    namaKorban: '',
    namaSamaran: '',
    nikKorban: '',
    tempatLahirKorban: '',
    tanggalLahirKorban: '',
    jenisKelaminKorban: 'Perempuan',
    usiaKorban: 18,
    kategoriKorban: 'Perempuan Dewasa',
    pendidikanKorban: 'SMA',
    pekerjaanKorban: 'Ibu Rumah Tangga',
    alamatKorban: '',
    kecamatanKorban: 'Aesesa',
    desaKelurahanKorban: 'Kelurahan Danga',
    rtRwKorban: '',
    disabilitas: false,
    jenisDisabilitas: '',
    isCustomPendidikan: false,
    customPendidikan: '',
    autoSamaran: true
  };
}

function createEmptyPelakuEntry(): PelakuFormEntry {
  return {
    namaPelaku: '',
    tempatLahirPelaku: '',
    tanggalLahirPelaku: '',
    usiaPelaku: 30,
    jenisKelaminPelaku: 'Laki-laki',
    hubunganPelaku: 'Suami / Pasangan',
    pekerjaanPelaku: '',
    domisiliPelaku: '',
    isCustomHubunganPelaku: false,
    customHubunganPelaku: ''
  };
}

function mapKorbanToFormEntry(item: Partial<DataKorbanItem>, hasInitialSamaran: boolean): KorbanFormEntry {
  const pendidikan = item.pendidikanKorban || 'SMA';
  const isCustom =
    pendidikan === 'Lainnya' ||
    !(PENDIDIKAN_PRESET_OPTIONS as readonly string[]).includes(pendidikan);
  return {
    namaKorban: item.namaKorban || '',
    namaSamaran: item.namaSamaran || '',
    nikKorban: item.nikKorban || '',
    tempatLahirKorban: item.tempatLahirKorban || '',
    tanggalLahirKorban: item.tanggalLahirKorban || '',
    jenisKelaminKorban: item.jenisKelaminKorban || 'Perempuan',
    usiaKorban: item.usiaKorban ?? 18,
    kategoriKorban: item.kategoriKorban || 'Perempuan Dewasa',
    pendidikanKorban: isCustom ? 'Lainnya' : pendidikan,
    pekerjaanKorban: item.pekerjaanKorban || 'Ibu Rumah Tangga',
    alamatKorban: item.alamatKorban || '',
    kecamatanKorban: item.kecamatanKorban || 'Aesesa',
    desaKelurahanKorban: item.desaKelurahanKorban || 'Kelurahan Danga',
    rtRwKorban: item.rtRwKorban || '',
    disabilitas: Boolean(item.disabilitas),
    jenisDisabilitas: item.jenisDisabilitas || '',
    isCustomPendidikan: isCustom,
    customPendidikan: isCustom && pendidikan !== 'Lainnya' ? pendidikan : '',
    autoSamaran: !hasInitialSamaran
  };
}

function mapPelakuToFormEntry(item: Partial<DataPelakuItem>): PelakuFormEntry {
  const hubungan = item.hubunganPelaku || 'Suami / Pasangan';
  const isCustom =
    hubungan === 'Lainnya' ||
    !(HUBUNGAN_PELAKU_PRESET_OPTIONS as readonly string[]).includes(hubungan);
  return {
    namaPelaku: item.namaPelaku || '',
    tempatLahirPelaku: item.tempatLahirPelaku || '',
    tanggalLahirPelaku: item.tanggalLahirPelaku || '',
    usiaPelaku: item.usiaPelaku ?? 30,
    jenisKelaminPelaku: item.jenisKelaminPelaku || 'Laki-laki',
    hubunganPelaku: (isCustom ? 'Lainnya' : hubungan) as HubunganPelaku,
    pekerjaanPelaku: item.pekerjaanPelaku || '',
    domisiliPelaku: item.domisiliPelaku || '',
    isCustomHubunganPelaku: isCustom,
    customHubunganPelaku: isCustom && hubungan !== 'Lainnya' ? String(hubungan) : ''
  };
}

export const CaseFormView: React.FC<CaseFormViewProps> = ({
  initialCase,
  allCases,
  pegawaiList,
  onSaveCase,
  onCancel,
  onOpenGuide,
  isReadOnly = false
}) => {
  const isEditing = Boolean(initialCase);

  const adminPegawai = pegawaiList.filter((p) => p.kategori === 'Admin SIPELKA');
  const kadisPegawai = pegawaiList.filter((p) => p.kategori === 'Kepala Dinas');
  const kabidPegawai = pegawaiList.filter((p) => p.kategori === 'Kepala Bidang');
  const pppaPegawai = pegawaiList.filter((p) => p.kategori === 'Tenaga Pendamping Bidang PPPA');
  const polresPegawai = pegawaiList.filter((p) => p.kategori === 'Tenaga Pendamping Unit PPA Polres');
  const medisPegawai = pegawaiList.filter((p) => p.kategori === 'Tenaga Medis Visum');

  const defaultAdmin = adminPegawai.find((p) => p.status === 'Aktif') || adminPegawai[0];
  const defaultKadis = kadisPegawai.find((p) => p.status === 'Aktif') || kadisPegawai[0];
  const defaultKabid = kabidPegawai.find((p) => p.status === 'Aktif') || kabidPegawai[0];
  const defaultPppa = pppaPegawai.find((p) => p.status === 'Aktif') || pppaPegawai[0];

  const initHubunganPelapor = initialCase?.hubunganPelaporDenganKorban || 'Korban Langsung';
  const initHubunganPelaporIsCustom =
    initHubunganPelapor === 'Lainnya' ||
    !(HUBUNGAN_PELAPOR_PRESET_OPTIONS as readonly string[]).includes(initHubunganPelapor);

  const initTempatKejadian = initialCase?.tempatKejadian || 'Rumah Tangga (KDRT)';
  const initTempatKejadianIsCustom =
    initTempatKejadian === 'Lainnya' ||
    !(TEMPAT_KEJADIAN_PRESET_OPTIONS as readonly string[]).includes(initTempatKejadian);

  const [isCustomHubunganPelapor, setIsCustomHubunganPelapor] = useState<boolean>(initHubunganPelaporIsCustom);
  const [customHubunganPelapor, setCustomHubunganPelapor] = useState<string>(
    initHubunganPelaporIsCustom && initHubunganPelapor !== 'Lainnya' ? initHubunganPelapor : ''
  );

  const [isCustomTempatKejadian, setIsCustomTempatKejadian] = useState<boolean>(initTempatKejadianIsCustom);
  const [customTempatKejadian, setCustomTempatKejadian] = useState<string>(
    initTempatKejadianIsCustom && initTempatKejadian !== 'Lainnya' ? initTempatKejadian : ''
  );

  // Jumlah & daftar Korban (wajib isi jumlah terlebih dahulu sebelum menginput data korban)
  const initialKorbanEntries: KorbanFormEntry[] = initialCase
    ? (initialCase.daftarKorban && initialCase.daftarKorban.length > 0
        ? initialCase.daftarKorban
        : [initialCase]
      ).map((k) => mapKorbanToFormEntry(k, Boolean(k.namaSamaran)))
    : [];

  const [jumlahKorbanInput, setJumlahKorbanInput] = useState<string>(
    initialCase ? String(Math.max(initialCase.jumlahKorban || 0, initialKorbanEntries.length, 1)) : ''
  );
  const [korbanList, setKorbanList] = useState<KorbanFormEntry[]>(initialKorbanEntries);

  // Jumlah & daftar Pelaku (wajib isi jumlah terlebih dahulu sebelum menginput data pelaku)
  const initialPelakuEntries: PelakuFormEntry[] = initialCase
    ? (initialCase.daftarPelaku && initialCase.daftarPelaku.length > 0
        ? initialCase.daftarPelaku
        : [initialCase]
      ).map((p) => mapPelakuToFormEntry(p))
    : [];

  const [jumlahPelakuInput, setJumlahPelakuInput] = useState<string>(
    initialCase ? String(Math.max(initialCase.jumlahPelaku || 0, initialPelakuEntries.length, 1)) : ''
  );
  const [pelakuList, setPelakuList] = useState<PelakuFormEntry[]>(initialPelakuEntries);

  const [formData, setFormData] = useState<Partial<KasusKekerasan>>({
    id: initialCase?.id || `KASUS-${Date.now()}`,
    nomorRegistrasi: initialCase?.nomorRegistrasi || generateRegistrationNumber(allCases),
    tanggalLapor: initialCase?.tanggalLapor || new Date().toISOString().slice(0, 10),
    tanggalKejadian: initialCase?.tanggalKejadian || new Date().toISOString().slice(0, 10),
    kecamatanTKP: initialCase?.kecamatanTKP || 'Aesesa',
    desaKelurahanTKP: initialCase?.desaKelurahanTKP || 'Kelurahan Danga',
    tempatKejadian: initTempatKejadian,

    namaPelapor: initialCase?.namaPelapor || '',
    hubunganPelaporDenganKorban: initHubunganPelapor,
    kontakPelapor: initialCase?.kontakPelapor || '',

    bentukKekerasan: initialCase?.bentukKekerasan || ['Kekerasan Fisik'],
    ringkasanKronologi: initialCase?.ringkasanKronologi || '',
    dampakKorban: initialCase?.dampakKorban || ['Trauma emosional'],

    tingkatUrgensi: initialCase?.tingkatUrgensi || 'Sedang',
    statusPenanganan: initialCase?.statusPenanganan || 'Pengaduan Masuk',

    // Sinkronisasi Pegawai & Tim Penanganan
    petugasPendamping: initialCase?.petugasPendamping || defaultPppa?.nama || 'Katarina Ose Wea, S.Tr.Sos',
    petugasPendampingId: initialCase?.petugasPendampingId || defaultPppa?.id || '',
    adminSipelka: initialCase?.adminSipelka || defaultAdmin?.nama || 'Yohanes Sina, S.Sos',
    adminSipelkaId: initialCase?.adminSipelkaId || defaultAdmin?.id || '',
    kepalaDinas: initialCase?.kepalaDinas || defaultKadis?.nama || 'Drs. Gabriel M. Dhey, M.Si',
    kepalaDinasId: initialCase?.kepalaDinasId || defaultKadis?.id || '',
    kepalaBidang: initialCase?.kepalaBidang || defaultKabid?.nama || 'Dra. Bernadetha M. Soa, M.Si',
    kepalaBidangId: initialCase?.kepalaBidangId || defaultKabid?.id || '',
    petugasPolres: initialCase?.petugasPolres || '',
    petugasPolresId: initialCase?.petugasPolresId || '',
    tenagaMedis: initialCase?.tenagaMedis || '',
    tenagaMedisId: initialCase?.tenagaMedisId || '',

    layananDibutuhkan: initialCase?.layananDibutuhkan || ['Konseling & Trauma Healing Psikologis'],
    riwayatPenanganan: initialCase?.riwayatPenanganan || [],
    keteranganTambahan: initialCase?.keteranganTambahan || ''
  });

  const [errorMessage, setErrorMessage] = useState('');
  const [showQuickGuide, setShowQuickGuide] = useState(false);
  const [fotoPengaduan, setFotoPengaduan] = useState<FotoDokumentasiKegiatan[]>(
    () => (initialCase?.fotoDokumentasiPengaduan || []).filter((f) => isSafeImageDataUrl(f.dataUrl))
  );
  const [isCompressingFoto, setIsCompressingFoto] = useState(false);
  const [lightboxFoto, setLightboxFoto] = useState<FotoDokumentasiKegiatan | null>(null);
  const fotoPengaduanInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadFotoPengaduan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsCompressingFoto(true);
    setErrorMessage('');
    try {
      const uploaded: FotoDokumentasiKegiatan[] = [];
      for (const file of Array.from(files)) {
        try {
          const compressed = await compressDocumentationPhoto(file);
          uploaded.push(compressed);
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Gagal memproses foto dokumentasi pengaduan.';
          setErrorMessage(msg);
        }
      }
      if (uploaded.length > 0) {
        setFotoPengaduan((prev) => [...prev, ...uploaded]);
      }
    } finally {
      setIsCompressingFoto(false);
      e.target.value = '';
    }
  };

  // Perbarui nomor registrasi otomatis sesuai urutan waktu penginputan kasus saat daftar kasus termuat
  useEffect(() => {
    if (!isEditing) {
      setFormData((prev) => ({
        ...prev,
        nomorRegistrasi: generateRegistrationNumber(allCases)
      }));
    }
  }, [allCases, isEditing]);

  const handleJumlahKorbanChange = (rawValue: string) => {
    const cleaned = rawValue.replace(/[^\d]/g, '');
    if (!cleaned) {
      setJumlahKorbanInput('');
      setKorbanList([]);
      return;
    }
    const parsed = Math.min(Math.max(parseInt(cleaned, 10) || 0, 1), 50);
    setJumlahKorbanInput(String(parsed));
    setKorbanList((prev) => {
      if (prev.length === parsed) return prev;
      if (prev.length > parsed) return prev.slice(0, parsed);
      const next = [...prev];
      while (next.length < parsed) {
        next.push(createEmptyKorbanEntry());
      }
      return next;
    });
  };

  const handleJumlahPelakuChange = (rawValue: string) => {
    const cleaned = rawValue.replace(/[^\d]/g, '');
    if (!cleaned) {
      setJumlahPelakuInput('');
      setPelakuList([]);
      return;
    }
    const parsed = Math.min(Math.max(parseInt(cleaned, 10) || 0, 1), 50);
    setJumlahPelakuInput(String(parsed));
    setPelakuList((prev) => {
      if (prev.length === parsed) return prev;
      if (prev.length > parsed) return prev.slice(0, parsed);
      const next = [...prev];
      while (next.length < parsed) {
        next.push(createEmptyPelakuEntry());
      }
      return next;
    });
  };

  const updateKorbanAt = (index: number, updater: (prev: KorbanFormEntry) => KorbanFormEntry) => {
    setKorbanList((prev) => prev.map((item, i) => (i === index ? updater(item) : item)));
  };

  const updatePelakuAt = (index: number, updater: (prev: PelakuFormEntry) => PelakuFormEntry) => {
    setPelakuList((prev) => prev.map((item, i) => (i === index ? updater(item) : item)));
  };

  // Toggle Bentuk Kekerasan
  const toggleBentukKekerasan = (val: BentukKekerasan) => {
    const list = formData.bentukKekerasan || [];
    if (list.includes(val)) {
      if (list.length > 1) {
        setFormData({ ...formData, bentukKekerasan: list.filter((b) => b !== val) });
      }
    } else {
      setFormData({ ...formData, bentukKekerasan: [...list, val] });
    }
  };

  // Toggle Layanan
  const toggleLayanan = (val: string) => {
    const list = formData.layananDibutuhkan || [];
    if (list.includes(val)) {
      setFormData({ ...formData, layananDibutuhkan: list.filter((l) => l !== val) });
    } else {
      setFormData({ ...formData, layananDibutuhkan: [...list, val] });
    }
  };

  // Handle Desa dropdown depending on selected Kecamatan
  const selectedKecData = DAFTAR_KECAMATAN.find((k) => k.nama === formData.kecamatanTKP);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.namaPelapor?.trim()) {
      setErrorMessage('Nama pelapor wajib diisi.');
      return;
    }
    if (isCustomHubunganPelapor && !customHubunganPelapor.trim()) {
      setErrorMessage('Silakan isi manual hubungan pelapor dengan korban.');
      return;
    }

    if (korbanList.length < 1) {
      setErrorMessage('Silakan isi Jumlah Korban terlebih dahulu (minimal 1 orang) dan lengkapi data korban.');
      return;
    }
    for (let i = 0; i < korbanList.length; i++) {
      const k = korbanList[i];
      if (!k.namaKorban.trim()) {
        setErrorMessage(`Nama Lengkap Korban ke-${i + 1} wajib diisi.`);
        return;
      }
      if (k.isCustomPendidikan && !k.customPendidikan.trim()) {
        setErrorMessage(`Silakan isi manual pendidikan terakhir untuk Korban ke-${i + 1}.`);
        return;
      }
    }

    if (pelakuList.length < 1) {
      setErrorMessage('Silakan isi Jumlah Pelaku terlebih dahulu (minimal 1 orang) dan lengkapi data pelaku.');
      return;
    }
    for (let i = 0; i < pelakuList.length; i++) {
      const p = pelakuList[i];
      if (!p.namaPelaku.trim()) {
        setErrorMessage(`Nama Terlapor / Terduga Pelaku ke-${i + 1} wajib diisi.`);
        return;
      }
      if (p.isCustomHubunganPelaku && !p.customHubunganPelaku.trim()) {
        setErrorMessage(`Silakan isi manual hubungan Pelaku ke-${i + 1} dengan korban.`);
        return;
      }
    }

    if (isCustomTempatKejadian && !customTempatKejadian.trim()) {
      setErrorMessage('Silakan isi manual kategori tempat kejadian.');
      return;
    }
    if (!formData.ringkasanKronologi?.trim()) {
      setErrorMessage('Ringkasan kronologi kejadian wajib diisi untuk asesmen penanganan.');
      return;
    }

    // Cyber Security Check: Pindai seluruh isian terhadap SQL Injection & XSS
    const fieldsToCheck = [
      formData.namaPelapor || '',
      formData.ringkasanKronologi || '',
      formData.keteranganTambahan || '',
      customHubunganPelapor,
      customTempatKejadian,
      ...korbanList.flatMap((k) => [
        k.namaKorban,
        k.nikKorban || '',
        k.tempatLahirKorban || '',
        k.customPendidikan,
        k.rtRwKorban || ''
      ]),
      ...pelakuList.flatMap((p) => [
        p.namaPelaku,
        p.tempatLahirPelaku || '',
        p.customHubunganPelaku,
        p.domisiliPelaku || ''
      ])
    ];

    for (const text of fieldsToCheck) {
      const threat = detectSecurityThreat(text);
      if (threat.isMalicious) {
        console.warn('Peringatan Keamanan: Terdeteksi upaya payload tidak aman:', threat.reason);
      }
    }

    const resolvedKorbanList: DataKorbanItem[] = korbanList.map((k) => {
      const constructedAlamat = `${k.rtRwKorban ? `RT/RW ${k.rtRwKorban}, ` : ''}${k.desaKelurahanKorban ? `${k.desaKelurahanKorban}, ` : ''}Kec. ${k.kecamatanKorban || 'Aesesa'}`;
      const resolvedSamaran =
        k.namaSamaran.trim() ||
        buildAutoSamaran(k.namaKorban, k.usiaKorban, k.jenisKelaminKorban) ||
        'Korban';
      return {
        namaKorban: k.namaKorban.trim(),
        namaSamaran: resolvedSamaran,
        nikKorban: k.nikKorban || '',
        tempatLahirKorban: k.tempatLahirKorban || '',
        tanggalLahirKorban: k.tanggalLahirKorban || '',
        jenisKelaminKorban: k.jenisKelaminKorban,
        usiaKorban: k.usiaKorban,
        kategoriKorban: k.kategoriKorban,
        pendidikanKorban: k.isCustomPendidikan ? k.customPendidikan.trim() : k.pendidikanKorban,
        pekerjaanKorban: k.pekerjaanKorban,
        alamatKorban: constructedAlamat,
        kecamatanKorban: k.kecamatanKorban,
        desaKelurahanKorban: k.desaKelurahanKorban,
        rtRwKorban: k.rtRwKorban || '',
        disabilitas: k.disabilitas,
        jenisDisabilitas: k.disabilitas ? k.jenisDisabilitas || '' : ''
      };
    });

    const resolvedPelakuList: DataPelakuItem[] = pelakuList.map((p) => ({
      namaPelaku: p.namaPelaku.trim(),
      tempatLahirPelaku: p.tempatLahirPelaku || '',
      tanggalLahirPelaku: p.tanggalLahirPelaku || '',
      usiaPelaku: p.usiaPelaku,
      jenisKelaminPelaku: p.jenisKelaminPelaku,
      hubunganPelaku: (p.isCustomHubunganPelaku
        ? p.customHubunganPelaku.trim()
        : p.hubunganPelaku) as HubunganPelaku,
      pekerjaanPelaku: p.pekerjaanPelaku || '',
      domisiliPelaku: p.domisiliPelaku || ''
    }));

    const primaryKorban = resolvedKorbanList[0];
    const primaryPelaku = resolvedPelakuList[0];

    const finalNomorRegistrasi = isEditing
      ? formData.nomorRegistrasi || generateRegistrationNumber(allCases)
      : generateRegistrationNumber(allCases, new Date());

    const validFotoPengaduan = fotoPengaduan.filter((f) => isSafeImageDataUrl(f.dataUrl));

    const formWithResolvedFields: Partial<KasusKekerasan> = {
      ...formData,
      nomorRegistrasi: finalNomorRegistrasi,
      hubunganPelaporDenganKorban: isCustomHubunganPelapor
        ? customHubunganPelapor.trim()
        : formData.hubunganPelaporDenganKorban,
      fotoDokumentasiPengaduan: validFotoPengaduan.length > 0 ? validFotoPengaduan : undefined,
      tempatKejadian: (isCustomTempatKejadian
        ? customTempatKejadian.trim()
        : formData.tempatKejadian) as TempatKejadian,
      jumlahKorban: resolvedKorbanList.length,
      daftarKorban: resolvedKorbanList,
      ...primaryKorban,
      jumlahPelaku: resolvedPelakuList.length,
      daftarPelaku: resolvedPelakuList,
      ...primaryPelaku
    };

    const sanitizedFormData = sanitizeObjectData(formWithResolvedFields);

    const existingHistory =
      formData.riwayatPenanganan && formData.riwayatPenanganan.length > 0
        ? [...formData.riwayatPenanganan]
        : [
            {
              id: 'CAT-' + Date.now(),
              tanggal: formData.tanggalLapor || new Date().toISOString().slice(0, 10),
              petugas: formData.petugasPendamping || 'Staf PPPA',
              instansi: 'UPTD PPA Dinas PMDP3A Kab. Nagekeo',
              tindakan: 'Penerimaan Laporan & Penginputan Data ke SIPELKA',
              hasilDanCatatan: 'Berkas kasus berhasil didaftarkan ke sistem SIPELKA Nagekeo.',
              statusLayanan: (initialCase?.statusPenanganan || formData.statusPenanganan || 'Pengaduan Masuk') as KasusKekerasan['statusPenanganan']
            }
          ];

    if (
      initialCase &&
      formData.statusPenanganan &&
      formData.statusPenanganan !== initialCase.statusPenanganan
    ) {
      existingHistory.unshift({
        id: 'CAT-' + (Date.now() + 1),
        tanggal: new Date().toISOString().slice(0, 10),
        petugas: formData.petugasPendamping || 'Staf PPPA',
        instansi: 'UPTD PPA Dinas PMDP3A Kab. Nagekeo',
        tindakan: `Pembaruan Status Layanan: ${formData.statusPenanganan}`,
        hasilDanCatatan: `Status penanganan berubah dari "${initialCase.statusPenanganan}" menjadi "${formData.statusPenanganan}".`,
        statusLayanan: formData.statusPenanganan
      });
    }

    const payload: KasusKekerasan = {
      ...(sanitizedFormData as KasusKekerasan),
      riwayatPenanganan: existingHistory
    };

    if (JSON.stringify(payload).length > 48000) {
      setErrorMessage(
        'Ukuran foto dokumentasi pada berkas ini melebihi batas sel Google Spreadsheet (~4-5 foto per berkas). Silakan hapus sebagian foto dokumentasi terlebih dahulu.'
      );
      return;
    }

    onSaveCase(payload);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {isReadOnly && (
        <div className="p-4 bg-amber-50 border-2 border-amber-300 rounded-2xl text-xs sm:text-sm text-amber-900 font-bold flex items-center gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <span>Mode Pimpinan (Hanya Melihat - Read Only): Anda masuk sebagai Pimpinan / Kepala Bidang PPPA. Formulir ini ditampilkan dalam mode baca saja. Perubahan data tidak dapat disimpan.</span>
          </div>
        </div>
      )}

      {/* 1. Colorful Official Header Banner (Biru Muda) */}
      <div className="bg-gradient-to-r from-sky-200 via-sky-100 to-blue-200 text-sky-950 p-6 sm:p-7 rounded-3xl border border-sky-300 shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-gradient-to-l from-white/50 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-400" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-extrabold text-sky-800 uppercase tracking-wider">
              <span>Formulir Asesmen Terpadu SIPELKA</span>
              <span>·</span>
              <span className="text-blue-950">Dinas PMDP3A Nagekeo</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-sky-950 tracking-tight">
              {isEditing ? `Ubah Berkas Kasus: ${formData.nomorRegistrasi}` : 'Formulir Penerimaan & Registrasi Kasus PPPA'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 font-medium">
              Pencatatan data pengaduan kekerasan perempuan dan anak sesuai standar Kementerian PPPA Republik Indonesia.
            </p>
          </div>

          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-sky-950 bg-white hover:bg-sky-50 border border-sky-300 rounded-xl transition-all shadow-xs shrink-0 self-start sm:self-center"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Register</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-4 bg-rose-50 border-2 border-rose-300 rounded-2xl flex items-center gap-3 text-xs text-rose-800 font-medium shadow-xs">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Quick Guide & Instructions Alert (Biru Muda) */}
      <div className="bg-gradient-to-r from-sky-100 via-blue-100 to-cyan-100 rounded-2xl p-4 sm:p-5 text-sky-950 shadow-xs border border-sky-300 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shrink-0 shadow-xs">
              <BookOpen className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-sky-950 flex items-center gap-2">
                <span>Panduan Cepat Pengisian Berkas Kasus (5 Bagian)</span>
              </h3>
              <p className="text-[11px] text-slate-700 font-medium">
                Isi data secara berurutan: Pelapor &rarr; Korban &rarr; Pelaku &rarr; Kronologi/Asesmen &rarr; Tim Petugas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setShowQuickGuide(!showQuickGuide)}
              className="px-3 py-1.5 bg-white/90 hover:bg-white text-sky-950 text-xs font-bold rounded-lg border border-sky-300 transition-colors flex items-center gap-1.5 shadow-2xs"
            >
              <HelpCircle className="w-3.5 h-3.5 text-sky-700" />
              <span>{showQuickGuide ? 'Tutup Tips' : 'Lihat Tips Pengisian'}</span>
              {showQuickGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 text-xs font-extrabold rounded-lg shadow-sm transition-colors flex items-center gap-1"
              >
                <span>Buku Panduan Lengkap</span>
                <Sparkles className="w-3.5 h-3.5 text-slate-950" />
              </button>
            )}
          </div>
        </div>

        {showQuickGuide && (
          <div className="pt-3 border-t border-white/15 grid grid-cols-1 md:grid-cols-5 gap-2.5 text-[11px] animate-fade-in">
            <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 space-y-1">
              <strong className="text-amber-300 block font-bold">1. Pelapor</strong>
              <span className="text-sky-100 block">Nomor registrasi otomatis, pilih Petugas Pendamping Utama PPPA.</span>
            </div>
            <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 space-y-1">
              <strong className="text-amber-300 block font-bold">2. Korban</strong>
              <span className="text-sky-100 block">NIK 16 digit, usia, domisili kecamatan, dan inisial samaran privasi.</span>
            </div>
            <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 space-y-1">
              <strong className="text-amber-300 block font-bold">3. Pelaku</strong>
              <span className="text-sky-100 block">Identitas terlapor & hubungan dengan korban (KDRT, tetangga, dll).</span>
            </div>
            <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 space-y-1">
              <strong className="text-amber-300 block font-bold">4. Kronologi</strong>
              <span className="text-sky-100 block">Centang bentuk kekerasan, uraikan fakta kejadian & tingkat urgensi.</span>
            </div>
            <div className="bg-white/10 p-2.5 rounded-xl border border-white/10 space-y-1">
              <strong className="text-amber-300 block font-bold">5. Tim Petugas</strong>
              <span className="text-sky-100 block">Pilih petugas Unit PPA Polres, Dokter Forensik VeR, & Admin Pencatat.</span>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SECTION 1: Nomor Registrasi & Pelapor (Soft Sky Blue + Floral Mother & Daughter) */}
        <div className="relative overflow-hidden bg-transparent p-6 sm:p-7 rounded-3xl border-2 border-sky-300/90 shadow-sm">
          <div className="absolute inset-0 pointer-events-none select-none z-0" aria-hidden="true">
            <img
              src={formBgBiruImg}
              alt="Latar Ibu dan Anak Nuansa Biru Langit"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-35 brightness-110 contrast-75"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 space-y-4">
          <div className="pb-1 flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-3 bg-white/95 backdrop-blur-xs px-4 py-2.5 rounded-2xl border border-sky-200/90 shadow-xs">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                01
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-blue-950 uppercase tracking-wide">
                  1. Data Penerimaan Laporan & Pihak Pelapor
                </h2>
                <p className="text-xs font-medium text-slate-700">
                  Informasi pencatatan awal, nomor registrasi resmi, dan pihak yang menyampaikan aduan
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="inline-block font-bold text-slate-900 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                  Nomor Registrasi Resmi
                </label>
                <span className="text-[10px] font-bold text-emerald-800 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md border border-emerald-200 shadow-2xs">
                  Otomatis
                </span>
              </div>
              <input
                type="text"
                value={formData.nomorRegistrasi}
                readOnly
                className="w-full px-3 py-2 bg-slate-100/95 backdrop-blur-xs border border-slate-300 rounded-lg font-mono font-bold text-slate-800 cursor-not-allowed shadow-xs"
                required
              />
              <p className="inline-block text-[10px] font-medium text-slate-700 mt-1 bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs">
                Terisi otomatis sesuai urutan waktu penginputan kasus.
              </p>
            </div>

            <div>
              <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Tanggal Lapor
              </label>
              <input
                type="date"
                value={formData.tanggalLapor}
                onChange={(e) => setFormData({ ...formData, tanggalLapor: e.target.value })}
                className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-xs"
                required
              />
            </div>

            {/* Petugas Pendamping Utama - Terkoneksi ke Data Pegawai Tenaga Pendamping Bidang PPPA */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="inline-block font-bold text-slate-900 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                  Petugas Pendamping Utama *
                </label>
                <span className="text-[10px] font-bold text-indigo-800 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md border border-indigo-200 shadow-2xs">
                  Data Pegawai PPPA
                </span>
              </div>
              <select
                value={
                  formData.petugasPendampingId ||
                  pppaPegawai.find((p) => p.nama === formData.petugasPendamping)?.id ||
                  (pppaPegawai.some((p) => p.nama === formData.petugasPendamping) ? '' : formData.petugasPendamping ? 'custom' : '')
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'custom') {
                    // Biarkan manual jika custom
                    return;
                  }
                  const sel = pppaPegawai.find((p) => p.id === val);
                  if (sel) {
                    setFormData({
                      ...formData,
                      petugasPendampingId: sel.id,
                      petugasPendamping: sel.nama
                    });
                  } else {
                    setFormData({
                      ...formData,
                      petugasPendampingId: '',
                      petugasPendamping: ''
                    });
                  }
                }}
                className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                required
              >
                <option value="">-- Pilih Tenaga Pendamping Bidang PPPA --</option>
                {pppaPegawai.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nama} — {p.jabatan} {p.status === 'Aktif' ? '(Aktif)' : `(${p.status})`}
                  </option>
                ))}
                {formData.petugasPendamping && !pppaPegawai.some((p) => p.nama === formData.petugasPendamping) && (
                  <option value="custom">
                    {formData.petugasPendamping} (Data Kustom / Manual)
                  </option>
                )}
              </select>

              {/* Info ringkas pegawai yang terpilih */}
              {(() => {
                const currentPppa = pppaPegawai.find(
                  (p) => p.id === formData.petugasPendampingId || p.nama === formData.petugasPendamping
                );
                if (currentPppa) {
                  return (
                    <div className="mt-1.5 p-2 bg-white/95 backdrop-blur-xs border border-indigo-200 rounded-lg text-[11px] text-indigo-950 flex flex-wrap items-center gap-x-2 gap-y-0.5 shadow-2xs">
                      <span className="font-bold text-indigo-900">{currentPppa.jabatan}</span>
                      <span>·</span>
                      <span className="text-slate-700 font-medium">{currentPppa.instansi}</span>
                      {currentPppa.telepon && (
                        <>
                          <span>·</span>
                          <span className="font-mono text-emerald-700 font-semibold">WA: {currentPppa.telepon}</span>
                        </>
                      )}
                    </div>
                  );
                }
                return (
                  <p className="inline-block text-[11px] font-medium text-slate-800 mt-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md shadow-2xs">
                    Pilih pegawai dari kategori Tenaga Pendamping Bidang PPPA.
                  </p>
                );
              })()}
            </div>

            <div>
              <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Nama Lengkap Pelapor *
              </label>
              <input
                type="text"
                value={formData.namaPelapor}
                onChange={(e) => setFormData({ ...formData, namaPelapor: e.target.value })}
                placeholder="Nama orang yang melapor"
                className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-xs"
                required
              />
            </div>

            <div>
              <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Hubungan dengan Korban
              </label>
              <select
                value={isCustomHubunganPelapor ? 'Lainnya' : formData.hubunganPelaporDenganKorban}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'Lainnya') {
                    setIsCustomHubunganPelapor(true);
                    setFormData({ ...formData, hubunganPelaporDenganKorban: 'Lainnya' });
                  } else {
                    setIsCustomHubunganPelapor(false);
                    setCustomHubunganPelapor('');
                    setFormData({ ...formData, hubunganPelaporDenganKorban: val });
                  }
                }}
                className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-xs"
                required
              >
                {HUBUNGAN_PELAPOR_PRESET_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              {isCustomHubunganPelapor && (
                <input
                  type="text"
                  value={customHubunganPelapor}
                  onChange={(e) => setCustomHubunganPelapor(e.target.value)}
                  placeholder="Tuliskan hubungan pelapor dengan korban..."
                  className="mt-2 w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-blue-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-xs"
                  required
                />
              )}
            </div>

            <div>
              <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Kontak HP / Telepon Pelapor
              </label>
              <input
                type="text"
                value={formData.kontakPelapor}
                onChange={(e) => setFormData({ ...formData, kontakPelapor: e.target.value })}
                placeholder="0812-xxxx-xxxx"
                className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-xs"
              />
            </div>
          </div>

          {/* Upload Foto Dokumentasi Saat Pengaduan */}
          <div className="p-4 bg-white/95 backdrop-blur-xs rounded-2xl border border-dashed border-sky-300 shadow-xs space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="font-extrabold text-blue-950 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-blue-600" />
                  <span>Foto Dokumentasi Saat Pengaduan (Opsional)</span>
                </span>
                <p className="text-[11px] text-slate-600">
                  Unggah foto dokumentasi penerimaan pengaduan atau bukti awal (otomatis dioptimalkan untuk Google Spreadsheet).
                </p>
              </div>
              {!isReadOnly && (
                <>
                  <input
                    ref={fotoPengaduanInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleUploadFotoPengaduan}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isCompressingFoto}
                    onClick={() => fotoPengaduanInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-xs transition-colors disabled:opacity-60"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{isCompressingFoto ? 'Memproses Foto...' : 'Upload Foto Dokumentasi'}</span>
                  </button>
                </>
              )}
            </div>

            {fotoPengaduan.length > 0 && (
              <div className="flex flex-wrap gap-2.5 pt-1">
                {fotoPengaduan.map(
                  (foto) =>
                    isSafeImageDataUrl(foto.dataUrl) && (
                      <div
                        key={foto.id}
                        className="relative group w-20 h-20 rounded-xl border border-sky-200 overflow-hidden bg-slate-100 shadow-xs"
                      >
                        <button
                          type="button"
                          onClick={() => setLightboxFoto(foto)}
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
                            onClick={() =>
                              setFotoPengaduan((prev) => prev.filter((item) => item.id !== foto.id))
                            }
                            title="Hapus foto dokumentasi"
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow hover:bg-rose-700"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )
                )}
              </div>
            )}
          </div>
          </div>
        </div>

        {/* SECTION 2: Data Korban & Asesmen Kerentanan (Lavender / Indigo + Mother & Child in Meadow) */}
        <div className="relative overflow-hidden bg-transparent p-6 sm:p-7 rounded-3xl border-2 border-indigo-300/90 shadow-sm">
          <div className="absolute inset-0 pointer-events-none select-none z-0" aria-hidden="true">
            <img
              src={formBgIndigoImg}
              alt="Latar Ibu dan Anak Nuansa Lavender Indigo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-35 brightness-110 contrast-75"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 space-y-4">
          <div className="pb-1 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-3 bg-white/95 backdrop-blur-xs px-4 py-2.5 rounded-2xl border border-indigo-200/90 shadow-xs">
              <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                02
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-indigo-950 uppercase tracking-wide">
                  2. Identitas Korban & Asesmen Kerentanan
                </h2>
                <p className="text-xs font-medium text-slate-700">
                  Isi jumlah korban terlebih dahulu, lalu lengkapi data masing-masing korban
                </p>
              </div>
            </div>
          </div>

          {/* Langkah Awal: Jumlah Korban */}
          <div className="p-4 bg-white/95 backdrop-blur-xs rounded-2xl border-2 border-indigo-300 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <label className="font-extrabold text-indigo-950 block">
                Jumlah Korban dalam Kasus Ini *
              </label>
              <p className="text-[11px] text-slate-600">
                Isi jumlah korban (1 atau lebih) untuk memunculkan kolom pengisian data tiap korban.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const curr = parseInt(jumlahKorbanInput || '0', 10);
                  if (curr > 1) handleJumlahKorbanChange(String(curr - 1));
                }}
                disabled={!jumlahKorbanInput || parseInt(jumlahKorbanInput, 10) <= 1}
                className="w-8 h-9 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-40 font-bold text-indigo-900"
              >
                -
              </button>
              <input
                type="number"
                min={1}
                max={50}
                value={jumlahKorbanInput}
                onChange={(e) => handleJumlahKorbanChange(e.target.value)}
                placeholder="Isi jml"
                className="w-24 px-3 py-2 bg-white border-2 border-indigo-400 rounded-lg font-mono font-bold text-center text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                required
              />
              <button
                type="button"
                onClick={() => {
                  const curr = parseInt(jumlahKorbanInput || '0', 10);
                  handleJumlahKorbanChange(String(curr + 1));
                }}
                className="w-8 h-9 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 font-bold text-indigo-900"
              >
                +
              </button>
              <span className="font-semibold text-slate-700 ml-1">Orang</span>
            </div>
          </div>

          {korbanList.length === 0 ? (
            <div className="p-5 bg-white/90 backdrop-blur-xs rounded-2xl border border-dashed border-indigo-300 text-center text-xs text-indigo-950 font-medium">
              Silakan isi <strong>Jumlah Korban</strong> di atas terlebih dahulu (misalnya: <strong>1</strong>, <strong>2</strong>, atau lebih) untuk menampilkan formulir pengisian data korban.
            </div>
          ) : (
            <div className="space-y-5">
              {korbanList.map((korban, kIdx) => (
                <div
                  key={kIdx}
                  className="p-4 sm:p-5 bg-white/75 backdrop-blur-xs rounded-2xl border border-indigo-200/90 space-y-4 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-indigo-200/80">
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold text-indigo-950 bg-indigo-100 px-3 py-1 rounded-lg border border-indigo-200">
                      <span>Data Korban {korbanList.length > 1 ? `ke-${kIdx + 1} dari ${korbanList.length}` : 'Utama'}</span>
                    </span>
                    {korban.namaKorban && (
                      <span className="text-[11px] font-semibold text-slate-700 truncate">
                        {korban.namaKorban}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Nama Lengkap Korban {korbanList.length > 1 ? `#${kIdx + 1}` : ''} *
                      </label>
                      <input
                        type="text"
                        value={korban.namaKorban}
                        onChange={(e) => {
                          const nama = e.target.value;
                          updateKorbanAt(kIdx, (prev) => ({
                            ...prev,
                            namaKorban: nama,
                            namaSamaran: prev.autoSamaran
                              ? buildAutoSamaran(nama, prev.usiaKorban, prev.jenisKelaminKorban)
                              : prev.namaSamaran
                          }));
                        }}
                        placeholder="Sesuai KTP / Akta Kelahiran"
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Nama Samaran / Kode Privasi
                      </label>
                      <input
                        type="text"
                        value={korban.namaSamaran}
                        onChange={(e) =>
                          updateKorbanAt(kIdx, (prev) => ({
                            ...prev,
                            namaSamaran: e.target.value,
                            autoSamaran: false
                          }))
                        }
                        placeholder="Contoh: Ny. MGD (32 th) / An. TN (13 th)"
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        NIK Korban (16 Digit)
                      </label>
                      <input
                        type="text"
                        value={korban.nikKorban || ''}
                        onChange={(e) =>
                          updateKorbanAt(kIdx, (prev) => ({ ...prev, nikKorban: e.target.value }))
                        }
                        placeholder="5316xxxxxxxxxxxx"
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-mono font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                      />
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Tempat Lahir Korban
                      </label>
                      <input
                        type="text"
                        value={korban.tempatLahirKorban || ''}
                        onChange={(e) =>
                          updateKorbanAt(kIdx, (prev) => ({ ...prev, tempatLahirKorban: e.target.value }))
                        }
                        placeholder="Contoh: Mbay / Boawae / Ende"
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                      />
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Tanggal Lahir Korban
                      </label>
                      <input
                        type="date"
                        value={korban.tanggalLahirKorban || ''}
                        onChange={(e) => {
                          const dob = e.target.value;
                          const computedAge = calculateAgeFromBirthDate(dob);
                          updateKorbanAt(kIdx, (prev) => {
                            if (computedAge === null) {
                              return { ...prev, tanggalLahirKorban: dob };
                            }
                            const cat: KategoriKorban =
                              computedAge < 18
                                ? prev.jenisKelaminKorban === 'Perempuan'
                                  ? 'Anak Perempuan'
                                  : 'Anak Laki-Laki'
                                : 'Perempuan Dewasa';
                            return {
                              ...prev,
                              tanggalLahirKorban: dob,
                              usiaKorban: computedAge,
                              kategoriKorban: prev.disabilitas ? 'Disabilitas / Rentan' : cat,
                              namaSamaran: prev.autoSamaran
                                ? buildAutoSamaran(prev.namaKorban, computedAge, prev.jenisKelaminKorban)
                                : prev.namaSamaran
                            };
                          });
                        }}
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                      />
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Jenis Kelamin Korban
                      </label>
                      <select
                        value={korban.jenisKelaminKorban}
                        onChange={(e) => {
                          const jk = e.target.value as 'Perempuan' | 'Laki-laki';
                          updateKorbanAt(kIdx, (prev) => {
                            const cat: KategoriKorban =
                              prev.usiaKorban < 18
                                ? jk === 'Perempuan'
                                  ? 'Anak Perempuan'
                                  : 'Anak Laki-Laki'
                                : 'Perempuan Dewasa';
                            return {
                              ...prev,
                              jenisKelaminKorban: jk,
                              kategoriKorban: prev.disabilitas ? 'Disabilitas / Rentan' : cat,
                              namaSamaran: prev.autoSamaran
                                ? buildAutoSamaran(prev.namaKorban, prev.usiaKorban, jk)
                                : prev.namaSamaran
                            };
                          });
                        }}
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                      >
                        <option value="Perempuan">Perempuan</option>
                        <option value="Laki-laki">Laki-laki (Anak)</option>
                      </select>
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Usia Korban (Tahun)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={120}
                        value={korban.usiaKorban}
                        onChange={(e) => {
                          const age = parseInt(e.target.value, 10) || 0;
                          updateKorbanAt(kIdx, (prev) => {
                            const cat: KategoriKorban =
                              age < 18
                                ? prev.jenisKelaminKorban === 'Perempuan'
                                  ? 'Anak Perempuan'
                                  : 'Anak Laki-Laki'
                                : 'Perempuan Dewasa';
                            return {
                              ...prev,
                              usiaKorban: age,
                              kategoriKorban: prev.disabilitas ? 'Disabilitas / Rentan' : cat,
                              namaSamaran: prev.autoSamaran
                                ? buildAutoSamaran(prev.namaKorban, age, prev.jenisKelaminKorban)
                                : prev.namaSamaran
                            };
                          });
                        }}
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-mono font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Kategori Korban
                      </label>
                      <select
                        value={korban.kategoriKorban}
                        onChange={(e) =>
                          updateKorbanAt(kIdx, (prev) => ({
                            ...prev,
                            kategoriKorban: e.target.value as KategoriKorban
                          }))
                        }
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                      >
                        <option value="Perempuan Dewasa">Perempuan Dewasa</option>
                        <option value="Anak Perempuan">Anak Perempuan (&lt; 18 th)</option>
                        <option value="Anak Laki-Laki">Anak Laki-Laki (&lt; 18 th)</option>
                        <option value="Disabilitas / Rentan">Disabilitas / Rentan</option>
                      </select>
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Kecamatan Domisili Korban
                      </label>
                      <select
                        value={korban.kecamatanKorban}
                        onChange={(e) => {
                          const newKec = e.target.value as KecamatanNagekeo;
                          const kecObj = DAFTAR_KECAMATAN.find((k) => k.nama === newKec);
                          const firstDesa = kecObj?.desa[0] || '';
                          updateKorbanAt(kIdx, (prev) => ({
                            ...prev,
                            kecamatanKorban: newKec,
                            desaKelurahanKorban: firstDesa
                          }));
                        }}
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                      >
                        {DAFTAR_KECAMATAN.map((k) => (
                          <option key={k.nama} value={k.nama}>
                            Kec. {k.nama}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Desa / Kelurahan Domisili (2026)
                      </label>
                      <select
                        value={korban.desaKelurahanKorban || ''}
                        onChange={(e) =>
                          updateKorbanAt(kIdx, (prev) => ({
                            ...prev,
                            desaKelurahanKorban: e.target.value
                          }))
                        }
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                      >
                        {(DAFTAR_KECAMATAN.find((k) => k.nama === korban.kecamatanKorban)?.desa || []).map(
                          (d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          )
                        )}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        RT / RW / Dusun / Nama Jalan
                      </label>
                      <input
                        type="text"
                        value={korban.rtRwKorban || ''}
                        onChange={(e) =>
                          updateKorbanAt(kIdx, (prev) => ({ ...prev, rtRwKorban: e.target.value }))
                        }
                        placeholder="Contoh: RT 04 / RW 02, Dusun Wolokoli"
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                      />
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Pendidikan Terakhir
                      </label>
                      <select
                        value={korban.isCustomPendidikan ? 'Lainnya' : korban.pendidikanKorban || 'SMA'}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'Lainnya') {
                            updateKorbanAt(kIdx, (prev) => ({
                              ...prev,
                              isCustomPendidikan: true,
                              pendidikanKorban: 'Lainnya'
                            }));
                          } else {
                            updateKorbanAt(kIdx, (prev) => ({
                              ...prev,
                              isCustomPendidikan: false,
                              customPendidikan: '',
                              pendidikanKorban: val
                            }));
                          }
                        }}
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                      >
                        <option value="Tidak Sekolah">Tidak Sekolah</option>
                        <option value="TK">TK</option>
                        <option value="SD">SD</option>
                        <option value="SMP">SMP</option>
                        <option value="SMA">SMA</option>
                        <option value="D3">D3</option>
                        <option value="SI">SI (Sarjana)</option>
                        <option value="Lainnya">Lainnya</option>
                      </select>
                      {korban.isCustomPendidikan && (
                        <input
                          type="text"
                          value={korban.customPendidikan}
                          onChange={(e) =>
                            updateKorbanAt(kIdx, (prev) => ({
                              ...prev,
                              customPendidikan: e.target.value
                            }))
                          }
                          placeholder="Tuliskan pendidikan terakhir secara manual..."
                          className="mt-2 w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-indigo-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                          required
                        />
                      )}
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Pekerjaan Korban
                      </label>
                      <input
                        type="text"
                        value={korban.pekerjaanKorban}
                        onChange={(e) =>
                          updateKorbanAt(kIdx, (prev) => ({
                            ...prev,
                            pekerjaanKorban: e.target.value
                          }))
                        }
                        placeholder="Pelajar / IRT / Petani / Honorer / Swasta"
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
                      />
                    </div>

                    <div className="flex items-center gap-3 pt-4">
                      <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-slate-900 bg-white/92 backdrop-blur-xs px-3 py-1.5 rounded-lg border border-white/80 shadow-2xs">
                        <input
                          type="checkbox"
                          checked={korban.disabilitas}
                          onChange={(e) =>
                            updateKorbanAt(kIdx, (prev) => ({
                              ...prev,
                              disabilitas: e.target.checked,
                              kategoriKorban: e.target.checked
                                ? 'Disabilitas / Rentan'
                                : prev.usiaKorban < 18
                                ? prev.jenisKelaminKorban === 'Perempuan'
                                  ? 'Anak Perempuan'
                                  : 'Anak Laki-Laki'
                                : 'Perempuan Dewasa'
                            }))
                          }
                          className="rounded border-slate-400 text-indigo-900 focus:ring-indigo-600 w-4 h-4"
                        />
                        <span>Penyandang Disabilitas</span>
                      </label>
                      {korban.disabilitas && (
                        <input
                          type="text"
                          value={korban.jenisDisabilitas || ''}
                          onChange={(e) =>
                            updateKorbanAt(kIdx, (prev) => ({
                              ...prev,
                              jenisDisabilitas: e.target.value
                            }))
                          }
                          placeholder="Jenis disabilitas (Fisik / Rungu / Netra / Intelektual)"
                          className="px-2.5 py-1.5 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg text-xs font-medium text-slate-900 flex-1 shadow-xs"
                        />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </div>

        {/* SECTION 3: Data Terlapor & TKP (Warm Amber / Gold + Mother & Son Rice Terraces) */}
        <div className="relative overflow-hidden bg-transparent p-6 sm:p-7 rounded-3xl border-2 border-amber-300/90 shadow-sm">
          <div className="absolute inset-0 pointer-events-none select-none z-0" aria-hidden="true">
            <img
              src={formBgEmasImg}
              alt="Latar Ibu dan Anak Nuansa Emas Pedesaan"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-35 brightness-110 contrast-75"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 space-y-4">
          <div className="pb-1 flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-3 bg-white/95 backdrop-blur-xs px-4 py-2.5 rounded-2xl border border-amber-200/90 shadow-xs">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 font-black text-xs flex items-center justify-center shadow-xs shrink-0">
                03
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-amber-950 uppercase tracking-wide">
                  3. Data Terlapor (Pelaku) & Tempat Kejadian Perkara (TKP)
                </h2>
                <p className="text-xs font-medium text-slate-700">
                  Isi jumlah pelaku terlebih dahulu, lalu lengkapi data masing-masing terlapor &amp; lokasi TKP
                </p>
              </div>
            </div>
          </div>

          {/* Langkah Awal: Jumlah Pelaku */}
          <div className="p-4 bg-white/95 backdrop-blur-xs rounded-2xl border-2 border-amber-300 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <label className="font-extrabold text-amber-950 block">
                Jumlah Pelaku / Terlapor dalam Kasus Ini *
              </label>
              <p className="text-[11px] text-slate-600">
                Isi jumlah pelaku (1 atau lebih) untuk memunculkan kolom pengisian data tiap terlapor.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const curr = parseInt(jumlahPelakuInput || '0', 10);
                  if (curr > 1) handleJumlahPelakuChange(String(curr - 1));
                }}
                disabled={!jumlahPelakuInput || parseInt(jumlahPelakuInput, 10) <= 1}
                className="w-8 h-9 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 disabled:opacity-40 font-bold text-amber-950"
              >
                -
              </button>
              <input
                type="number"
                min={1}
                max={50}
                value={jumlahPelakuInput}
                onChange={(e) => handleJumlahPelakuChange(e.target.value)}
                placeholder="Isi jml"
                className="w-24 px-3 py-2 bg-white border-2 border-amber-400 rounded-lg font-mono font-bold text-center text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
                required
              />
              <button
                type="button"
                onClick={() => {
                  const curr = parseInt(jumlahPelakuInput || '0', 10);
                  handleJumlahPelakuChange(String(curr + 1));
                }}
                className="w-8 h-9 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 font-bold text-amber-950"
              >
                +
              </button>
              <span className="font-semibold text-slate-700 ml-1">Orang</span>
            </div>
          </div>

          {pelakuList.length === 0 ? (
            <div className="p-5 bg-white/90 backdrop-blur-xs rounded-2xl border border-dashed border-amber-400 text-center text-xs text-amber-950 font-medium">
              Silakan isi <strong>Jumlah Pelaku</strong> di atas terlebih dahulu (misalnya: <strong>1</strong>, <strong>2</strong>, atau lebih) untuk menampilkan formulir pengisian data pelaku.
            </div>
          ) : (
            <div className="space-y-4">
              {pelakuList.map((pelaku, pIdx) => (
                <div
                  key={pIdx}
                  className="p-4 sm:p-5 bg-white/75 backdrop-blur-xs rounded-2xl border border-amber-200/90 space-y-4 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-200/80">
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold text-amber-950 bg-amber-100 px-3 py-1 rounded-lg border border-amber-200">
                      <span>Data Terlapor / Pelaku {pelakuList.length > 1 ? `ke-${pIdx + 1} dari ${pelakuList.length}` : 'Utama'}</span>
                    </span>
                    {pelaku.namaPelaku && (
                      <span className="text-[11px] font-semibold text-slate-700 truncate">
                        {pelaku.namaPelaku}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Nama Terlapor / Terduga Pelaku {pelakuList.length > 1 ? `#${pIdx + 1}` : ''} *
                      </label>
                      <input
                        type="text"
                        value={pelaku.namaPelaku}
                        onChange={(e) =>
                          updatePelakuAt(pIdx, (prev) => ({ ...prev, namaPelaku: e.target.value }))
                        }
                        placeholder="Nama lengkap atau panggilan"
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
                        required
                      />
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Hubungan Pelaku dengan Korban
                      </label>
                      <select
                        value={pelaku.isCustomHubunganPelaku ? 'Lainnya' : pelaku.hubunganPelaku}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'Lainnya') {
                            updatePelakuAt(pIdx, (prev) => ({
                              ...prev,
                              isCustomHubunganPelaku: true,
                              hubunganPelaku: 'Lainnya'
                            }));
                          } else {
                            updatePelakuAt(pIdx, (prev) => ({
                              ...prev,
                              isCustomHubunganPelaku: false,
                              customHubunganPelaku: '',
                              hubunganPelaku: val as HubunganPelaku
                            }));
                          }
                        }}
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
                      >
                        {HUBUNGAN_PELAKU_PRESET_OPTIONS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                      {pelaku.isCustomHubunganPelaku && (
                        <input
                          type="text"
                          value={pelaku.customHubunganPelaku}
                          onChange={(e) =>
                            updatePelakuAt(pIdx, (prev) => ({
                              ...prev,
                              customHubunganPelaku: e.target.value
                            }))
                          }
                          placeholder="Tuliskan hubungan pelaku dengan korban..."
                          className="mt-2 w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-amber-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
                          required
                        />
                      )}
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Usia Pelaku (Tahun)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={pelaku.usiaPelaku ?? ''}
                        onChange={(e) =>
                          updatePelakuAt(pIdx, (prev) => ({
                            ...prev,
                            usiaPelaku: parseInt(e.target.value, 10) || 0
                          }))
                        }
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-mono font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
                      />
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Tempat Lahir Pelaku
                      </label>
                      <input
                        type="text"
                        value={pelaku.tempatLahirPelaku || ''}
                        onChange={(e) =>
                          updatePelakuAt(pIdx, (prev) => ({
                            ...prev,
                            tempatLahirPelaku: e.target.value
                          }))
                        }
                        placeholder="Contoh: Boawae / Nangaroro"
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
                      />
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Tanggal Lahir Pelaku
                      </label>
                      <input
                        type="date"
                        value={pelaku.tanggalLahirPelaku || ''}
                        onChange={(e) => {
                          const dob = e.target.value;
                          const computedAge = calculateAgeFromBirthDate(dob);
                          updatePelakuAt(pIdx, (prev) => ({
                            ...prev,
                            tanggalLahirPelaku: dob,
                            usiaPelaku: computedAge !== null ? computedAge : prev.usiaPelaku
                          }));
                        }}
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
                      />
                    </div>

                    <div>
                      <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                        Jenis Kelamin Pelaku
                      </label>
                      <select
                        value={pelaku.jenisKelaminPelaku}
                        onChange={(e) =>
                          updatePelakuAt(pIdx, (prev) => ({
                            ...prev,
                            jenisKelaminPelaku: e.target.value as 'Laki-laki' | 'Perempuan'
                          }))
                        }
                        className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
                      >
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Data Waktu & Lokasi Tempat Kejadian Perkara (TKP) */}
          <div className="p-4 sm:p-5 bg-white/75 backdrop-blur-xs rounded-2xl border border-amber-200/90 space-y-3 shadow-2xs">
            <div className="text-xs font-extrabold text-amber-950 uppercase tracking-wide">
              Waktu &amp; Lokasi Tempat Kejadian Perkara (TKP)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">

            <div>
              <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Tanggal Kejadian Perkara
              </label>
              <input
                type="date"
                value={formData.tanggalKejadian}
                onChange={(e) => setFormData({ ...formData, tanggalKejadian: e.target.value })}
                className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
                required
              />
            </div>

            <div>
              <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Kecamatan TKP (Kabupaten Nagekeo) *
              </label>
              <select
                value={formData.kecamatanTKP}
                onChange={(e) => {
                  const newKec = e.target.value as KecamatanNagekeo;
                  const kecObj = DAFTAR_KECAMATAN.find((k) => k.nama === newKec);
                  setFormData({
                    ...formData,
                    kecamatanTKP: newKec,
                    desaKelurahanTKP: kecObj?.desa[0] || ''
                  });
                }}
                className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
              >
                {DAFTAR_KECAMATAN.map((k) => (
                  <option key={k.nama} value={k.nama}>
                    Kec. {k.nama}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Desa / Kelurahan TKP
              </label>
              <select
                value={formData.desaKelurahanTKP}
                onChange={(e) => setFormData({ ...formData, desaKelurahanTKP: e.target.value })}
                className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
              >
                {selectedKecData?.desa.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Kategori Tempat Kejadian
              </label>
              <select
                value={isCustomTempatKejadian ? 'Lainnya' : formData.tempatKejadian}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'Lainnya') {
                    setIsCustomTempatKejadian(true);
                    setFormData({ ...formData, tempatKejadian: 'Lainnya' });
                  } else {
                    setIsCustomTempatKejadian(false);
                    setCustomTempatKejadian('');
                    setFormData({ ...formData, tempatKejadian: val as TempatKejadian });
                  }
                }}
                className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
              >
                {TEMPAT_KEJADIAN_PRESET_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              {isCustomTempatKejadian && (
                <input
                  type="text"
                  value={customTempatKejadian}
                  onChange={(e) => setCustomTempatKejadian(e.target.value)}
                  placeholder="Tuliskan kategori / lokasi tempat kejadian secara manual..."
                  className="mt-2 w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-amber-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
                  required
                />
              )}
            </div>
          </div>
          </div>
          </div>
        </div>

        {/* SECTION 4: Bentuk Kekerasan, Kronologi & Layanan (Emerald / Teal + Mother & Child Reading) */}
        <div className="relative overflow-hidden bg-transparent p-6 sm:p-7 rounded-3xl border-2 border-emerald-300/90 shadow-sm">
          <div className="absolute inset-0 pointer-events-none select-none z-0" aria-hidden="true">
            <img
              src={formBgHijauImg}
              alt="Latar Ibu dan Anak Nuansa Hijau Pemulihan"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-35 brightness-110 contrast-75"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 space-y-4">
          <div className="pb-1 flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-3 bg-white/95 backdrop-blur-xs px-4 py-2.5 rounded-2xl border border-emerald-200/90 shadow-xs">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                04
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-emerald-950 uppercase tracking-wide">
                  4. Bentuk Kekerasan, Kronologi & Rencana Layanan
                </h2>
                <p className="text-xs font-medium text-slate-700">
                  Klasifikasi jenis pelanggaran, uraian ringkas kejadian, serta penentuan urgensi respon terpadu
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            {/* Bentuk Kekerasan Multi-checkbox */}
            <div>
              <label className="inline-block font-bold text-slate-900 mb-2 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Bentuk Kekerasan yang Dialami (Bisa pilih lebih dari satu) *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {DAFTAR_BENTUK_KEKERASAN.map((bentuk) => {
                  const isChecked = (formData.bentukKekerasan || []).includes(bentuk);
                  const style = getBentukKekerasanStyle(bentuk);
                  return (
                    <label
                      key={bentuk}
                      onClick={() => toggleBentukKekerasan(bentuk)}
                      className={`flex items-center justify-between gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-all backdrop-blur-xs shadow-2xs ${
                        isChecked ? style.cardChecked : style.cardUnchecked
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className={`rounded border-slate-400 shrink-0 ${style.checkboxAccent}`}
                        />
                        <span className="leading-snug">{bentuk}</span>
                      </span>
                      <span className={`w-3 h-3 rounded-full shrink-0 ${style.dot}`} />
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Kronologi */}
            <div>
              <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Ringkasan Kronologi Kejadian *
              </label>
              <textarea
                rows={4}
                value={formData.ringkasanKronologi}
                onChange={(e) => setFormData({ ...formData, ringkasanKronologi: e.target.value })}
                placeholder="Ceritakan secara kronologis peristiwa yang terjadi, waktu kejadian, tindakan pelaku, dan saksi yang mengetahui..."
                className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 leading-relaxed shadow-xs"
                required
              />
            </div>

            {/* Tingkat Urgensi & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                  Tingkat Urgensi Penanganan
                </label>
                <select
                  value={formData.tingkatUrgensi}
                  onChange={(e) => setFormData({ ...formData, tingkatUrgensi: e.target.value as TingkatUrgensi })}
                  className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 shadow-xs"
                >
                  <option value="Darurat">Darurat (Ancaman jiwa, butuh evakuasi / Visum &lt;24 Jam)</option>
                  <option value="Tinggi">Tinggi (Luka berat / trauma akut / pelaku satu rumah)</option>
                  <option value="Sedang">Sedang (Butuh mediasi / konseling / pemulihan)</option>
                  <option value="Rendah">Rendah (Konsultasi / pemantauan rutin)</option>
                </select>
              </div>

              <div>
                <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                  Status Penanganan Terkini
                </label>
                <select
                  value={formData.statusPenanganan}
                  onChange={(e) => setFormData({ ...formData, statusPenanganan: e.target.value as StatusPenanganan })}
                  className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 shadow-xs"
                >
                  {DAFTAR_STATUS_PENANGANAN.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Layanan Rujukan yang dibutuhkan */}
            <div>
              <label className="inline-block font-bold text-slate-900 mb-2 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Rencana Layanan & Rujukan Terpadu (UPTD PPA & Jejaring Kab. Nagekeo)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {LAYANAN_OPTIONS.map((layanan) => {
                  const isChecked = (formData.layananDibutuhkan || []).includes(layanan);
                  return (
                    <label
                      key={layanan}
                      onClick={() => toggleLayanan(layanan)}
                      className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors backdrop-blur-xs shadow-2xs ${
                        isChecked
                          ? 'bg-amber-50/95 border-amber-400 text-amber-950 font-bold'
                          : 'bg-white/95 border-slate-300 text-slate-800 font-medium hover:bg-white'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="rounded border-slate-400 text-amber-600 focus:ring-amber-500"
                      />
                      <span>{layanan}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Keterangan Tambahan */}
            <div>
              <label className="inline-block font-bold text-slate-900 mb-1.5 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                Catatan Asesmen Tambahan / Tindak Lanjut Khusus
              </label>
              <input
                type="text"
                value={formData.keteranganTambahan}
                onChange={(e) => setFormData({ ...formData, keteranganTambahan: e.target.value })}
                placeholder="Contoh: Saksi adalah tetangga samping rumah; korban membutuhkan juru bahasa isyarat"
                className="w-full px-3 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 shadow-xs"
              />
            </div>
          </div>
          </div>
        </div>

        {/* SECTION 5: Tim Penanganan Terpadu & Sinkronisasi Petugas SIPELKA (Vibrant Flores Colors) */}
        <div className="relative overflow-hidden bg-transparent p-6 sm:p-7 rounded-3xl border-2 border-rose-300/80 shadow-sm">
          <div className="absolute inset-0 pointer-events-none select-none z-0" aria-hidden="true">
            <img
              src={formBgPelangiImg}
              alt="Latar Ibu dan Anak Tenun Flores Berwarna"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center opacity-35 brightness-110 contrast-75"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 space-y-4">
          <div className="pb-1 flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-3 bg-white/95 backdrop-blur-xs px-4 py-2.5 rounded-2xl border border-rose-200/90 shadow-xs">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                05
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-blue-950 uppercase tracking-wide flex items-center gap-2">
                  <Users className="w-4 h-4 text-rose-600" />
                  5. Penugasan Tim Penanganan Terpadu & Sinkronisasi Petugas
                </h2>
                <p className="text-xs font-medium text-slate-700">
                  Data petugas yang dipilih akan tersinkron otomatis ke lembar penanganan, berita acara, dan riwayat kasus
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex text-[10px] font-bold text-rose-900 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full border border-rose-200 shadow-xs">
              Sinkronisasi SIPELKA
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {/* 1. Admin SIPELKA Pencatat */}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 font-bold text-slate-900 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                <Shield className="w-3.5 h-3.5 text-blue-700" />
                <span>Admin SIPELKA (Pencatat) *</span>
              </label>
              <select
                value={formData.adminSipelkaId || ''}
                onChange={(e) => {
                  const sel = adminPegawai.find((p) => p.id === e.target.value);
                  setFormData({
                    ...formData,
                    adminSipelkaId: e.target.value,
                    adminSipelka: sel?.nama || ''
                  });
                }}
                className="w-full px-2.5 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 shadow-xs"
              >
                <option value="">-- Pilih Admin SIPELKA --</option>
                {adminPegawai.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nama} ({p.jabatan})
                  </option>
                ))}
              </select>
              <p className="inline-block text-[10px] font-medium text-slate-800 bg-white/92 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs">
                Petugas yang memverifikasi input perkara.
              </p>
            </div>

            {/* 2. Tenaga Pendamping Bidang PPPA */}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 font-bold text-slate-900 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                <UserCheck className="w-3.5 h-3.5 text-indigo-700" />
                <span>Tenaga Pendamping PPPA *</span>
              </label>
              <select
                value={formData.petugasPendampingId || ''}
                onChange={(e) => {
                  const sel = pppaPegawai.find((p) => p.id === e.target.value);
                  setFormData({
                    ...formData,
                    petugasPendampingId: e.target.value,
                    petugasPendamping: sel?.nama || ''
                  });
                }}
                className="w-full px-2.5 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 shadow-xs"
              >
                <option value="">-- Pilih Pendamping PPPA --</option>
                {pppaPegawai.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nama} - {p.jabatan}
                  </option>
                ))}
              </select>
              <p className="inline-block text-[10px] font-medium text-slate-800 bg-white/92 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs">
                Pekerja sosial / konselor pendamping korban.
              </p>
            </div>

            {/* 3. Tenaga Pendamping Unit PPA Polres */}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 font-bold text-slate-900 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                <Gavel className="w-3.5 h-3.5 text-teal-700" />
                <span>Unit PPA Polres (Penyidik)</span>
              </label>
              <select
                value={formData.petugasPolresId || ''}
                onChange={(e) => {
                  const sel = polresPegawai.find((p) => p.id === e.target.value);
                  setFormData({
                    ...formData,
                    petugasPolresId: e.target.value,
                    petugasPolres: sel ? `${sel.nama} (${sel.jabatan})` : ''
                  });
                }}
                className="w-full px-2.5 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 shadow-xs"
              >
                <option value="">-- Tidak Ada / Koordinasi Menyusul --</option>
                {polresPegawai.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nama} ({p.jabatan})
                  </option>
                ))}
              </select>
              <p className="inline-block text-[10px] font-medium text-slate-800 bg-white/92 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs">
                Penyidik pembantu pendamping proses hukum.
              </p>
            </div>

            {/* 4. Tenaga Medis Visum */}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 font-bold text-slate-900 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                <Stethoscope className="w-3.5 h-3.5 text-emerald-700" />
                <span>Tenaga Medis Visum (VeR)</span>
              </label>
              <select
                value={formData.tenagaMedisId || ''}
                onChange={(e) => {
                  const sel = medisPegawai.find((p) => p.id === e.target.value);
                  setFormData({
                    ...formData,
                    tenagaMedisId: e.target.value,
                    tenagaMedis: sel ? `${sel.nama} (${sel.instansi})` : ''
                  });
                }}
                className="w-full px-2.5 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 shadow-xs"
              >
                <option value="">-- Tidak Ada / Medis Menyusul --</option>
                {medisPegawai.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nama} ({p.instansi})
                  </option>
                ))}
              </select>
              <p className="inline-block text-[10px] font-medium text-slate-800 bg-white/92 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs">
                Dokter pemeriksa luka & Visum et Repertum.
              </p>
            </div>

            {/* 5. Kepala Bidang PPPA Pengesah */}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 font-bold text-slate-900 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                <Award className="w-3.5 h-3.5 text-amber-700" />
                <span>Kepala Bidang PPPA (Penandatangan) *</span>
              </label>
              <select
                value={formData.kepalaBidangId || ''}
                onChange={(e) => {
                  const sel = kabidPegawai.find((p) => p.id === e.target.value);
                  setFormData({
                    ...formData,
                    kepalaBidangId: e.target.value,
                    kepalaBidang: sel?.nama || ''
                  });
                }}
                className="w-full px-2.5 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-600 shadow-xs"
              >
                <option value="">-- Pilih Kepala Bidang --</option>
                {kabidPegawai.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nama} (NIP: {p.nipOrIdentitas})
                  </option>
                ))}
              </select>
              <p className="inline-block text-[10px] font-medium text-slate-800 bg-white/92 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs">
                Pejabat penandatangan dari Data Pegawai.
              </p>
            </div>

            {/* 6. Kepala Dinas PMDP3A Pengesah */}
            <div className="space-y-1.5">
              <label className="inline-flex items-center gap-1.5 font-bold text-slate-900 bg-white/92 backdrop-blur-xs px-2.5 py-0.5 rounded-md border border-white/80 shadow-2xs">
                <Award className="w-3.5 h-3.5 text-rose-700" />
                <span>Kepala Dinas PMDP3A (Penandatangan) *</span>
              </label>
              <select
                value={formData.kepalaDinasId || ''}
                onChange={(e) => {
                  const sel = kadisPegawai.find((p) => p.id === e.target.value);
                  setFormData({
                    ...formData,
                    kepalaDinasId: e.target.value,
                    kepalaDinas: sel?.nama || ''
                  });
                }}
                className="w-full px-2.5 py-2 bg-white/95 backdrop-blur-xs border border-slate-300 rounded-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-600 shadow-xs"
              >
                <option value="">-- Pilih Kepala Dinas --</option>
                {kadisPegawai.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nama} (NIP: {p.nipOrIdentitas})
                  </option>
                ))}
              </select>
              <p className="inline-block text-[10px] font-medium text-slate-800 bg-white/92 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs">
                Kepala Dinas penandatangan resmi seluruh berkas cetak.
              </p>
            </div>
          </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            {isReadOnly ? 'Kembali' : 'Batal'}
          </button>
          {!isReadOnly && (
            <button
              type="submit"
              disabled={isCompressingFoto}
              className="flex items-center gap-2 px-6 py-2.5 text-xs font-black text-slate-950 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 rounded-xl transition-all shadow-md hover:shadow-lg ring-1 ring-white/50 disabled:opacity-60"
            >
              <Save className="w-4 h-4 text-slate-950" />
              <span>{isEditing ? 'Simpan Perubahan Berkas' : 'Daftarkan Kasus ke SIPELKA'}</span>
            </button>
          )}
        </div>
      </form>

      {/* Lightbox preview foto dokumentasi pengaduan */}
      {lightboxFoto && isSafeImageDataUrl(lightboxFoto.dataUrl) && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxFoto(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">
                  Dokumentasi Saat Pengaduan
                </p>
                <p className="text-[11px] text-slate-500 truncate">{lightboxFoto.namaFile}</p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxFoto(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-slate-900 flex items-center justify-center max-h-[75vh]">
              <img
                src={lightboxFoto.dataUrl}
                alt={lightboxFoto.namaFile}
                className="max-w-full max-h-[68vh] object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
