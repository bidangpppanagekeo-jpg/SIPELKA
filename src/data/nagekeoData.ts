import { KasusKekerasan, KecamatanNagekeo, PegawaiSIPELKA } from '../types';

export const DAFTAR_KECAMATAN: { nama: KecamatanNagekeo; ibukota: string; desa: string[] }[] = [
  {
    nama: 'Aesesa',
    ibukota: 'Mbay (Ibukota Kabupaten)',
    desa: [
      'Kelurahan Danga',
      'Kelurahan Dhawe',
      'Kelurahan Lape',
      'Kelurahan Mbay I',
      'Kelurahan Mbay II',
      'Kelurahan Towak',
      'Desa Aeramo',
      'Desa Labolewa',
      'Desa Marapokot',
      'Desa Nangadhero',
      'Desa Ngegedhawe',
      'Desa Nggolombay',
      'Desa Nggolonio',
      'Desa Olaia',
      'Desa Tadakisa',
      'Desa Tedamude',
      'Desa Tonggurambang',
      'Desa Waekokak'
    ]
  },
  {
    nama: 'Nangaroro',
    ibukota: 'Nangaroro',
    desa: [
      'Kelurahan Nangaroro',
      'Desa Bidoa',
      'Desa Degalea',
      'Desa Kodaute',
      'Desa Kotakeo',
      'Desa Kotakeo Dua',
      'Desa Kotakeo Satu',
      'Desa Nataute',
      'Desa Pagomogo',
      'Desa Podenura',
      'Desa Riti',
      'Desa Tonggo',
      'Desa Ulupulu',
      'Desa Ulupulu I',
      'Desa Utetoto',
      'Desa Woedoa',
      'Desa Wokodekororo',
      'Desa Wokowoe',
      'Desa Woewutu'
    ]
  },
  {
    nama: 'Boawae',
    ibukota: 'Boawae',
    desa: [
      'Kelurahan Boawae',
      'Kelurahan Nageoga',
      'Kelurahan Nagesapadhi',
      'Kelurahan Natanage',
      'Kelurahan Natanage Timur',
      'Kelurahan Olakile',
      'Kelurahan Ratongamobo',
      'Kelurahan Rega',
      'Kelurahan Wolopogo',
      'Desa Alorawe',
      'Desa Dhereisa',
      'Desa Focolodorawe',
      'Desa Gerodhere',
      'Desa Kelewae',
      'Desa Kelimado',
      'Desa Legederu',
      'Desa Mulakoli',
      'Desa Nagerawe',
      'Desa Raja',
      'Desa Raja Selatan',
      'Desa Raja Timur',
      'Desa Rigi',
      'Desa Rowa',
      'Desa Solo',
      'Desa Wea Au',
      'Desa Wolowea',
      'Desa Wolowea Barat',
      'Desa Wolowea Timur'
    ]
  },
  {
    nama: 'Mauponggo',
    ibukota: 'Mauponggo',
    desa: [
      'Kelurahan Mauponggo',
      'Desa Aewoe',
      'Desa Bela',
      'Desa Jawapogo',
      'Desa Keliwatulewa',
      'Desa Kotagana',
      'Desa Lajawajo',
      'Desa Lodaolo',
      'Desa Lokalaba',
      'Desa Maukeli',
      'Desa Salalejo',
      'Desa Sawu',
      'Desa Selalejo Timur',
      'Desa Ua',
      'Desa Ululoga',
      'Desa Woewolo',
      'Desa Woloede',
      'Desa Wolokisa',
      'Desa Wololelu',
      'Desa Wolotelu',
      'Desa Wuliwalo'
    ]
  },
  {
    nama: 'Wolowae',
    ibukota: 'Tendatoto',
    desa: [
      'Desa Anakoli',
      'Desa Natatoto',
      'Desa Tendakinde',
      'Desa Tendatoto',
      'Desa Totomala'
    ]
  },
  {
    nama: 'Keo Tengah',
    ibukota: 'Maundai',
    desa: [
      'Desa Keli',
      'Desa Kotodirumali',
      'Desa Kotowuji Barat',
      'Desa Kotowuji Timur',
      'Desa Ladolima',
      'Desa Ladolima Timur',
      'Desa Ladolima Utara',
      'Desa Lewangera',
      'Desa Mbaenuamuri',
      'Desa Ngera',
      'Desa Paumali',
      'Desa Pautola',
      'Desa Udiworowatu',
      'Desa Wajo',
      'Desa Wajo Timur',
      'Desa Witurombaua'
    ]
  },
  {
    nama: 'Aesesa Selatan',
    ibukota: 'Jerebuu',
    desa: [
      'Desa Rendu Tutubhada',
      'Desa Renduwawo',
      'Desa Rendubutowe',
      'Desa Wajomara',
      'Desa Kelimado'
    ]
  }
];

export const DAFTAR_BENTUK_KEKERASAN = [
  'Kekerasan Fisik',
  'Kekerasan Psikis',
  'Kekerasan Seksual',
  'Penelantaran',
  'Tindak Pidana Perdagangan Orang (TPPO)',
  'Eksploitasi Anak',
  'Kekerasan Berbasis Siber (KBSG)'
] as const;

export interface BentukKekerasanStyle {
  dot: string;
  cardChecked: string;
  cardUnchecked: string;
  checkboxAccent: string;
  badge: string;
}

export const BENTUK_KEKERASAN_STYLES: Record<string, BentukKekerasanStyle> = {
  'Kekerasan Seksual': {
    dot: 'bg-red-600',
    cardChecked: 'bg-red-100/95 border-red-500 text-red-950 font-bold ring-1 ring-red-400',
    cardUnchecked: 'bg-red-50/80 border-red-200 text-red-950 font-medium hover:bg-red-100/75',
    checkboxAccent: 'accent-red-600',
    badge: 'bg-red-50 text-red-800 border-red-300'
  },
  'Kekerasan Psikis': {
    dot: 'bg-yellow-400 ring-1 ring-yellow-500/60',
    cardChecked: 'bg-yellow-100/95 border-yellow-500 text-yellow-950 font-bold ring-1 ring-yellow-400',
    cardUnchecked: 'bg-yellow-50/85 border-yellow-300 text-yellow-950 font-medium hover:bg-yellow-100/80',
    checkboxAccent: 'accent-yellow-500',
    badge: 'bg-yellow-50 text-yellow-900 border-yellow-300'
  },
  'Kekerasan Fisik': {
    dot: 'bg-blue-600',
    cardChecked: 'bg-blue-100/95 border-blue-500 text-blue-950 font-bold ring-1 ring-blue-400',
    cardUnchecked: 'bg-blue-50/80 border-blue-200 text-blue-950 font-medium hover:bg-blue-100/75',
    checkboxAccent: 'accent-blue-600',
    badge: 'bg-blue-50 text-blue-800 border-blue-300'
  },
  Penelantaran: {
    dot: 'bg-orange-500',
    cardChecked: 'bg-orange-100/95 border-orange-500 text-orange-950 font-bold ring-1 ring-orange-400',
    cardUnchecked: 'bg-orange-50/80 border-orange-200 text-orange-950 font-medium hover:bg-orange-100/75',
    checkboxAccent: 'accent-orange-500',
    badge: 'bg-orange-50 text-orange-800 border-orange-300'
  },
  'Tindak Pidana Perdagangan Orang (TPPO)': {
    dot: 'bg-purple-600',
    cardChecked: 'bg-purple-100/95 border-purple-500 text-purple-950 font-bold ring-1 ring-purple-400',
    cardUnchecked: 'bg-purple-50/80 border-purple-200 text-purple-950 font-medium hover:bg-purple-100/75',
    checkboxAccent: 'accent-purple-600',
    badge: 'bg-purple-50 text-purple-800 border-purple-300'
  },
  'Eksploitasi Anak': {
    dot: 'bg-emerald-600',
    cardChecked: 'bg-emerald-100/95 border-emerald-500 text-emerald-950 font-bold ring-1 ring-emerald-400',
    cardUnchecked: 'bg-emerald-50/80 border-emerald-200 text-emerald-950 font-medium hover:bg-emerald-100/75',
    checkboxAccent: 'accent-emerald-600',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-300'
  },
  'Kekerasan Berbasis Siber (KBSG)': {
    dot: 'bg-cyan-600',
    cardChecked: 'bg-cyan-100/95 border-cyan-500 text-cyan-950 font-bold ring-1 ring-cyan-400',
    cardUnchecked: 'bg-cyan-50/80 border-cyan-200 text-cyan-950 font-medium hover:bg-cyan-100/75',
    checkboxAccent: 'accent-cyan-600',
    badge: 'bg-cyan-50 text-cyan-800 border-cyan-300'
  }
};

export const getBentukKekerasanStyle = (bentuk: string): BentukKekerasanStyle => {
  return (
    BENTUK_KEKERASAN_STYLES[bentuk] || {
      dot: 'bg-slate-500',
      cardChecked: 'bg-indigo-100/95 border-indigo-400 text-indigo-950 font-bold',
      cardUnchecked: 'bg-white/95 border-slate-300 text-slate-800 font-medium hover:bg-white',
      checkboxAccent: 'accent-indigo-600',
      badge: 'bg-slate-100 text-slate-800 border-slate-300'
    }
  );
};

export interface KecamatanStyle {
  dot: string;
  barGradient: string;
  labelText: string;
  countText: string;
  cardTheme: string;
  countBadge: string;
}

export const KECAMATAN_HIGHEST_STYLE: KecamatanStyle = {
  dot: 'bg-red-600',
  barGradient: 'from-red-600 to-rose-500',
  labelText: 'text-red-700 font-bold',
  countText: 'text-red-700',
  cardTheme: 'border-red-400 bg-gradient-to-br from-red-50/90 to-rose-50/85 ring-1 ring-red-200',
  countBadge: 'text-red-800 bg-white border-red-300'
};

export const KECAMATAN_STYLES: Record<KecamatanNagekeo, KecamatanStyle> = {
  Aesesa: {
    dot: 'bg-blue-600',
    barGradient: 'from-blue-600 to-blue-400',
    labelText: 'text-slate-700 font-medium',
    countText: 'text-slate-800',
    cardTheme: 'border-blue-200 bg-gradient-to-br from-white to-blue-50/75',
    countBadge: 'text-blue-900 bg-white border-blue-200'
  },
  Nangaroro: {
    dot: 'bg-violet-600',
    barGradient: 'from-violet-600 to-purple-400',
    labelText: 'text-slate-700 font-medium',
    countText: 'text-slate-800',
    cardTheme: 'border-violet-200 bg-gradient-to-br from-white to-violet-50/75',
    countBadge: 'text-violet-900 bg-white border-violet-200'
  },
  Boawae: {
    dot: 'bg-amber-500',
    barGradient: 'from-amber-500 to-yellow-400',
    labelText: 'text-slate-700 font-medium',
    countText: 'text-slate-800',
    cardTheme: 'border-amber-200 bg-gradient-to-br from-white to-amber-50/75',
    countBadge: 'text-amber-900 bg-white border-amber-200'
  },
  Mauponggo: {
    dot: 'bg-orange-500',
    barGradient: 'from-orange-500 to-orange-400',
    labelText: 'text-slate-700 font-medium',
    countText: 'text-slate-800',
    cardTheme: 'border-orange-200 bg-gradient-to-br from-white to-orange-50/75',
    countBadge: 'text-orange-900 bg-white border-orange-200'
  },
  Wolowae: {
    dot: 'bg-cyan-600',
    barGradient: 'from-cyan-600 to-sky-400',
    labelText: 'text-slate-700 font-medium',
    countText: 'text-slate-800',
    cardTheme: 'border-cyan-200 bg-gradient-to-br from-white to-cyan-50/75',
    countBadge: 'text-cyan-900 bg-white border-cyan-200'
  },
  'Keo Tengah': {
    dot: 'bg-fuchsia-600',
    barGradient: 'from-fuchsia-600 to-pink-400',
    labelText: 'text-slate-700 font-medium',
    countText: 'text-slate-800',
    cardTheme: 'border-fuchsia-200 bg-gradient-to-br from-white to-fuchsia-50/75',
    countBadge: 'text-fuchsia-900 bg-white border-fuchsia-200'
  },
  'Aesesa Selatan': {
    dot: 'bg-indigo-600',
    barGradient: 'from-indigo-600 to-indigo-400',
    labelText: 'text-slate-700 font-medium',
    countText: 'text-slate-800',
    cardTheme: 'border-indigo-200 bg-gradient-to-br from-white to-indigo-50/75',
    countBadge: 'text-indigo-900 bg-white border-indigo-200'
  }
};

export const getKecamatanStyle = (
  kecamatan: KecamatanNagekeo,
  isHighest: boolean
): KecamatanStyle => {
  if (isHighest) return KECAMATAN_HIGHEST_STYLE;
  return KECAMATAN_STYLES[kecamatan];
};

export const DAFTAR_STATUS_PENANGANAN = [
  'Pengaduan Masuk',
  'Asesmen & Identifikasi',
  'Pendampingan Medis / Visum',
  'Pendampingan Hukum & Kepolisian',
  'Konseling Psikologis',
  'Rumah Aman / Shelter',
  'Mediasi / Restoratif',
  'Reintegrasi & Pemulihan',
  'Kasus Selesai'
] as const;

export const JEJARING_LAYANAN_NAGEKEO = [
  {
    kategori: 'Instansi Utama & Perlindungan',
    nama: 'Bidang PPPA & UPTD PPA Dinas PMDP3A Kab. Nagekeo',
    alamat: 'Kompleks Civic Center Mbay, Jl. Soekarno-Hatta, Kec. Aesesa, Kab. Nagekeo, NTT',
    layanan: 'Penerimaan aduan, asesmen korban, pendampingan terpadu, rujukan, rumah aman sementara.'
  },
  {
    kategori: 'Penegakan Hukum & Keamanan',
    nama: 'Unit PPA Satuan Reskrim Kepolisian Resor (Polres) Nagekeo',
    alamat: 'Jl. Trans Flores, Mbay, Kec. Aesesa, Kab. Nagekeo, NTT',
    layanan: 'Penerimaan Laporan Polisi (LP), penyidikan tindak pidana perempuan & anak, pengamanan darurat, diversi anak.'
  },
  {
    kategori: 'Layanan Medis & Forensik',
    nama: 'RSUD Aeramo Kabupaten Nagekeo',
    alamat: 'Jl. Aeramo - Marapokot, Kel. Aeramo, Kec. Aesesa, Kab. Nagekeo',
    layanan: 'Pemeriksaan medis darurat, pengobatan cedera, Visum et Repertum (VeR), rujukan psikiatri.'
  },
  {
    kategori: 'Layanan Medis Primer',
    nama: 'Puskesmas Danga & 6 Puskesmas se-Kabupaten Nagekeo',
    alamat: 'Tersebar di 7 Kecamatan (Danga, Boawae, Mauponggo, Nangaroro, Keo Tengah, Wolowae, Aesesa Sel.)',
    layanan: 'Pertolongan pertama medis di tingkat kecamatan, koordinasi rujukan ke RSUD Aeramo.'
  },
  {
    kategori: 'Pusat Layanan Nasional',
    nama: 'Layanan Sahabat Perempuan dan Anak (SAPA 129 KemenPPPA)',
    alamat: 'Kementerian Pemberdayaan Perempuan dan Perlindungan Anak RI, Jakarta',
    layanan: 'Penerimaan aduan 24 jam skala nasional, koordinasi lintas daerah kasus TPPO & darurat.'
  }
];

export const INITIAL_PEGAWAI_DATA: PegawaiSIPELKA[] = [
  // 1. Data Admin SIPELKA
  {
    id: 'PEG-ADM-001',
    nama: 'Yohanes Sina, S.Sos',
    nipOrIdentitas: '19880914 201101 1 008',
    kategori: 'Admin SIPELKA',
    jabatan: 'Administrator & Pengelola Data SIPELKA',
    instansi: 'Dinas PMDP3A Kab. Nagekeo',
    telepon: '0813-3982-1102',
    email: 'yohanes.sipelka@nagekeokab.go.id',
    keahlian: 'Sistem Informasi Data Gender & Anak, Pengelola Register Kasus',
    status: 'Aktif',
    tanggalBergabung: '2020-02-01'
  },
  {
    id: 'PEG-ADM-002',
    nama: 'Theresia M. Loda, A.Md.Kom',
    nipOrIdentitas: '19940315 201903 2 006',
    kategori: 'Admin SIPELKA',
    jabatan: 'Operator SIPELKA & Verifikator Berkas Perkara',
    instansi: 'Dinas PMDP3A Kab. Nagekeo',
    telepon: '0822-4712-3345',
    email: 'theresia.loda@nagekeokab.go.id',
    keahlian: 'Entri Data SIPELKA, Validasi Dokumen Laporan',
    status: 'Aktif',
    tanggalBergabung: '2022-01-10'
  },

  // 1b. Kepala Dinas
  {
    id: 'PEG-KAD-001',
    nama: 'Drs. Gabriel M. Dhey, M.Si',
    nipOrIdentitas: '19690817 199803 1 009',
    kategori: 'Kepala Dinas',
    jabatan: 'Kepala Dinas PMDP3A Kabupaten Nagekeo',
    instansi: 'Dinas PMDP3A Kab. Nagekeo',
    telepon: '0812-3700-1100',
    email: 'kadis.pmdp3a@nagekeokab.go.id',
    keahlian: 'Pembina Utama & Pejabat Pengesah Berkas Dinas PMDP3A',
    status: 'Aktif',
    tanggalBergabung: '2021-01-04'
  },

  // 2. Kepala Bidang
  {
    id: 'PEG-KBD-001',
    nama: 'Dra. Bernadetha M. Soa, M.Si',
    nipOrIdentitas: '19740512 200212 2 004',
    kategori: 'Kepala Bidang',
    jabatan: 'Kepala Bidang Pemberdayaan Perempuan & Perlindungan Anak',
    instansi: 'Dinas PMDP3A Kab. Nagekeo',
    telepon: '0812-3890-5567',
    email: 'bernadetha.pppa@nagekeokab.go.id',
    keahlian: 'Pengambil Kebijakan PPPA, Pengesahan SPM PPA, Koordinasi Antar Lembaga',
    status: 'Aktif',
    tanggalBergabung: '2018-04-16'
  },

  // 3. Tenaga Pendamping Bidang PPPA
  {
    id: 'PEG-PPA-001',
    nama: 'Katarina Ose Wea, S.Tr.Sos',
    nipOrIdentitas: '19920822 201701 2 003',
    kategori: 'Tenaga Pendamping Bidang PPPA',
    jabatan: 'Pekerja Sosial Ahli Pertama / Konselor UPTD PPA',
    instansi: 'Dinas PMDP3A Kab. Nagekeo',
    telepon: '0812-4688-9912',
    email: 'katarina.wea@nagekeokab.go.id',
    keahlian: 'Sertifikasi Asesmen Risiko Bahaya, Trauma Healing, Pendampingan Korban Seksual & Anak',
    status: 'Aktif',
    tanggalBergabung: '2019-03-01'
  },
  {
    id: 'PEG-PPA-002',
    nama: 'Emanuel D. Ndate, S.Psi',
    nipOrIdentitas: '19901104 201602 1 002',
    kategori: 'Tenaga Pendamping Bidang PPPA',
    jabatan: 'Konselor Psikologis & Pendamping Perlindungan Khusus Anak',
    instansi: 'Dinas PMDP3A Kab. Nagekeo',
    telepon: '0813-5321-4490',
    email: 'emanuel.ndate@nagekeokab.go.id',
    keahlian: 'Konseling Krisis Emosional, Trauma Intervensi, Pendampingan Diversi ABH',
    status: 'Aktif',
    tanggalBergabung: '2020-07-15'
  },
  {
    id: 'PEG-PPA-003',
    nama: 'Maria Goreti Bupu, S.Sos',
    nipOrIdentitas: '19950619 202102 2 005',
    kategori: 'Tenaga Pendamping Bidang PPPA',
    jabatan: 'Petugas Penjangkauan & Pendamping Korban Lapangan',
    instansi: 'Dinas PMDP3A Kab. Nagekeo',
    telepon: '0852-3901-8843',
    email: 'goreti.bupu@nagekeokab.go.id',
    keahlian: 'Penanganan KDRT Komunitas Desa, Pengawasan Rumah Aman / Shelter',
    status: 'Aktif',
    tanggalBergabung: '2021-09-01'
  },

  // 4. Tenaga Pendamping Unit PPA Polres
  {
    id: 'PEG-POL-001',
    nama: 'Aipda Fransiskus X. Ndolu, S.H.',
    nipOrIdentitas: '83040921',
    kategori: 'Tenaga Pendamping Unit PPA Polres',
    jabatan: 'Kanit Perlindungan Perempuan dan Anak (PPA) Satreskrim',
    instansi: 'Kepolisian Resor (Polres) Nagekeo',
    telepon: '0821-4567-8910',
    email: 'unitppa.polresnagekeo@polri.go.id',
    keahlian: 'Penyidikan TPKS & Perlindungan Anak, BAP Ramah Anak, Restorative Justice',
    status: 'Aktif',
    tanggalBergabung: '2019-01-10'
  },
  {
    id: 'PEG-POL-002',
    nama: 'Briptu Maria Yuliana Eba, S.H.',
    nipOrIdentitas: '95080412',
    kategori: 'Tenaga Pendamping Unit PPA Polres',
    jabatan: 'Penyidik Pembantu Unit PPA Satreskrim',
    instansi: 'Kepolisian Resor (Polres) Nagekeo',
    telepon: '0812-4633-1189',
    email: 'maria.yuliana@polri.go.id',
    keahlian: 'Pemeriksaan Khusus Saksi Korban Perempuan & Anak, Pengawalan Kejaksaan',
    status: 'Aktif',
    tanggalBergabung: '2021-04-01'
  },

  // 5. Tenaga Medis Visum
  {
    id: 'PEG-MED-001',
    nama: 'dr. Stefanus W. Rangga, Sp.FM',
    nipOrIdentitas: '503/SIP-D/DPMPTSP/NGK/2023/044',
    kategori: 'Tenaga Medis Visum',
    jabatan: 'Dokter Spesialis Forensik Medikolegal / Tim Visum RSUD Aeramo',
    instansi: 'RSUD Aeramo Kabupaten Nagekeo',
    telepon: '0813-5333-8822',
    email: 'forensik.aeramo@nagekeokab.go.id',
    keahlian: 'Penerbitan Visum et Repertum (VeR) Fisik & Seksual, Saksi Ahli Medis Pro-Justitia',
    status: 'Aktif',
    tanggalBergabung: '2020-03-01'
  },
  {
    id: 'PEG-MED-002',
    nama: 'dr. Fransiska K. Mite',
    nipOrIdentitas: '503/SIP-D/DPMPTSP/NGK/2024/018',
    kategori: 'Tenaga Medis Visum',
    jabatan: 'Dokter Jaga IGD & Pemeriksa Medis Korban Kekerasan',
    instansi: 'RSUD Aeramo Kabupaten Nagekeo',
    telepon: '0812-3900-2211',
    email: 'fransiska.mite@nagekeokab.go.id',
    keahlian: 'Penanganan Medis Darurat, Dokumentasi Cidera Fisik & Rujukan Trauma',
    status: 'Aktif',
    tanggalBergabung: '2022-08-15'
  },
  {
    id: 'PEG-MED-003',
    nama: 'dr. Hironimus D. Leko',
    nipOrIdentitas: '19820516 201001 1 015',
    kategori: 'Tenaga Medis Visum',
    jabatan: 'Dokter Pemeriksa Medis Primer & Kepala Puskesmas Danga',
    instansi: 'Puskesmas Danga Kec. Aesesa',
    telepon: '0813-3921-1200',
    email: 'pkm.danga@nagekeokab.go.id',
    keahlian: 'Pemeriksaan Klinis Awal Tingkat Pertama Kecamatan, Skrining Kesehatan Korban',
    status: 'Aktif',
    tanggalBergabung: '2016-11-01'
  }
];

export const INITIAL_KASUS_DATA: KasusKekerasan[] = [
  {
    id: 'KASUS-2026-001',
    nomorRegistrasi: 'REG/PPA-NGK/2026/01/003',
    tanggalLapor: '2026-01-14',
    tanggalKejadian: '2026-01-12',
    kecamatanTKP: 'Aesesa',
    desaKelurahanTKP: 'Danga',
    tempatKejadian: 'Rumah Tangga (KDRT)',
    namaPelapor: 'Yustina Wea (Kader Posyandu)',
    hubunganPelaporDenganKorban: 'Kader Desa / Tetangga',
    kontakPelapor: '0812-4678-9901',

    namaKorban: 'Maria Goreti Dhema',
    namaSamaran: 'Ny. MGD (32 th)',
    nikKorban: '5316015509930002',
    jenisKelaminKorban: 'Perempuan',
    usiaKorban: 32,
    kategoriKorban: 'Perempuan Dewasa',
    pendidikanKorban: 'SMA',
    pekerjaanKorban: 'Ibu Rumah Tangga / Petani',
    alamatKorban: 'RT 04 / RW 02 Kelurahan Danga, Kec. Aesesa',
    kecamatanKorban: 'Aesesa',
    disabilitas: false,

    namaPelaku: 'Antonius M.',
    usiaPelaku: 37,
    jenisKelaminPelaku: 'Laki-laki',
    hubunganPelaku: 'Suami / Pasangan',
    pekerjaanPelaku: 'Wiraswasta / Buruh',
    domisiliPelaku: 'Kelurahan Danga, Aesesa',

    bentukKekerasan: ['Kekerasan Fisik', 'Kekerasan Psikis'],
    ringkasanKronologi:
      'Korban mengalami pemukulan pada bagian wajah dan punggung oleh suami berulang kali setelah perselisihan nafkah keluarga. Korban sempat melarikan diri ke rumah orang tua dan dibantu oleh kader posyandu untuk melaporkan ke UPTD PPA.',
    dampakKorban: ['Memar di mata kiri dan lengan', 'Trauma psikologis ketakutan bertemu pelaku'],

    tingkatUrgensi: 'Tinggi',
    statusPenanganan: 'Pendampingan Medis / Visum',
    petugasPendamping: 'Katarina E. (Konselor Bidang PPPA)',
    layananDibutuhkan: ['Visum et Repertum di RSUD Aeramo', 'Pendampingan LP Polres Nagekeo', 'Konseling Pemulihan'],
    riwayatPenanganan: [
      {
        id: 'CAT-001',
        tanggal: '2026-01-14',
        petugas: 'Katarina E.',
        instansi: 'UPTD PPA Nagekeo',
        tindakan: 'Penerimaan Laporan & Asesmen Awal',
        hasilDanCatatan: 'Korban datang diantar kader dalam kondisi syok. Dicatat data awal dan persetujuan pendampingan.'
      },
      {
        id: 'CAT-002',
        tanggal: '2026-01-15',
        petugas: 'dr. Hendra / Tim Forensik',
        instansi: 'RSUD Aeramo',
        tindakan: 'Pemeriksaan Visum et Repertum',
        hasilDanCatatan: 'Visum selesai dilaksanakan di RSUD Aeramo, hasil tercatat luka memar benda tumpul.'
      }
    ]
  },
  {
    id: 'KASUS-2026-002',
    nomorRegistrasi: 'REG/PPA-NGK/2026/02/011',
    tanggalLapor: '2026-02-08',
    tanggalKejadian: '2026-02-05',
    kecamatanTKP: 'Boawae',
    desaKelurahanTKP: 'Raba',
    tempatKejadian: 'Lingkungan Tempat Tinggal / Desa',
    namaPelapor: 'Fransiska B. (Ibu Kandung)',
    hubunganPelaporDenganKorban: 'Orang Tua / Ibu Kandung',
    kontakPelapor: '0821-3901-4452',

    namaKorban: 'Theresia N. (Inisial An. TN)',
    namaSamaran: 'An. TN (13 th)',
    nikKorban: '5316024108120001',
    jenisKelaminKorban: 'Perempuan',
    usiaKorban: 13,
    kategoriKorban: 'Anak Perempuan',
    pendidikanKorban: 'SMP Kelas VII',
    pekerjaanKorban: 'Pelajar',
    alamatKorban: 'Dusun Wolokoli, Desa Raba, Kec. Boawae',
    kecamatanKorban: 'Boawae',
    disabilitas: false,

    namaPelaku: 'Markus T.',
    usiaPelaku: 45,
    jenisKelaminPelaku: 'Laki-laki',
    hubunganPelaku: 'Tetangga',
    pekerjaanPelaku: 'Petani',
    domisiliPelaku: 'Desa Raba, Boawae',

    bentukKekerasan: ['Kekerasan Seksual', 'Kekerasan Psikis'],
    ringkasanKronologi:
      'Korban diiming-imingi uang saku saat pulang sekolah oleh terlapor dan ditarik ke dalam pondok kebun. Pelaku melakukan perbuatan cabul dan mengancam korban agar tidak bercerita. Guru BK sekolah mencurigai perubahan perilaku korban yang menangis dan enggan masuk kelas, lalu menghubungi keluarga dan UPTD PPA.',
    dampakKorban: ['Trauma psikologis berat', 'Menolak masuk sekolah', 'Rasa malu dan ketakutan mendalam'],

    tingkatUrgensi: 'Darurat',
    statusPenanganan: 'Pendampingan Hukum & Kepolisian',
    petugasPendamping: 'Yohanes S. (Pekerja Sosial PPA) & Briptu Clara (Unit PPA Polres)',
    layananDibutuhkan: ['Visum di RSUD Aeramo', 'Pendampingan Berita Acara Pemeriksaan (BAP) Anak', 'Trauma Healing Berkelanjutan', 'Bantuan Psikolog Klinis'],
    riwayatPenanganan: [
      {
        id: 'CAT-101',
        tanggal: '2026-02-08',
        petugas: 'Yohanes S.',
        instansi: 'UPTD PPA Nagekeo',
        tindakan: 'Konseling Kedaruratan & Pendampingan Awal',
        hasilDanCatatan: 'Anak didampingi ibu kandung. Diberikan rasa aman dan penguatan mental awal.'
      },
      {
        id: 'CAT-102',
        tanggal: '2026-02-09',
        petugas: 'Tim Medis RSUD Aeramo',
        instansi: 'RSUD Aeramo Mbay',
        tindakan: 'Pemeriksaan Fisik & Visum VeR Lengkap',
        hasilDanCatatan: 'Surat visum et repertum telah diterbitkan dan diserahkan kepada penyidik PPA Polres Nagekeo.'
      },
      {
        id: 'CAT-103',
        tanggal: '2026-02-12',
        petugas: 'Aipda Dominikus & Briptu Clara',
        instansi: 'Unit PPA Polres Nagekeo',
        tindakan: 'Pemeriksaan Saksi Korban dengan Perlakuan Khusus Anak',
        hasilDanCatatan: 'Proses BAP anak selesai dengan didampingi petugas PPA. Terduga pelaku telah ditahan di Mapolres Nagekeo.'
      }
    ]
  },
  {
    id: 'KASUS-2026-003',
    nomorRegistrasi: 'REG/PPA-NGK/2026/02/018',
    tanggalLapor: '2026-02-23',
    tanggalKejadian: '2025-11-10',
    kecamatanTKP: 'Mauponggo',
    desaKelurahanTKP: 'Mauponggo',
    tempatKejadian: 'Media Daring / Siber',
    namaPelapor: 'Kornelis D. (Kepala Desa)',
    hubunganPelaporDenganKorban: 'Pemerintah Desa / Aparat',
    kontakPelapor: '0813-8899-7712',

    namaKorban: 'Elisabeth M. (Inisial EM)',
    namaSamaran: 'Sdri. EM (22 th)',
    nikKorban: '5316045903040003',
    jenisKelaminKorban: 'Perempuan',
    usiaKorban: 22,
    kategoriKorban: 'Perempuan Dewasa',
    pendidikanKorban: 'SMA',
    pekerjaanKorban: 'Pekerja Migran (Eks PMI non-prosedural)',
    alamatKorban: 'Desa Mauponggo, Kec. Mauponggo',
    kecamatanKorban: 'Mauponggo',
    disabilitas: false,

    namaPelaku: 'Oknum Calo Perekrut / Jaringan Ilegal',
    usiaPelaku: 40,
    jenisKelaminPelaku: 'Laki-laki',
    hubunganPelaku: 'Orang Tidak Dikenal',
    pekerjaanPelaku: 'Perekrut Tenaga Kerja Ilegal',
    domisiliPelaku: 'Luar Daerah / Batam',

    bentukKekerasan: ['Tindak Pidana Perdagangan Orang (TPPO)', 'Penelantaran'],
    ringkasanKronologi:
      'Korban direkrut secara non-prosedural dengan janji bekerja di restoran di Malaysia, namun ditampung secara tidak layak di penampungan ilegal dan gaji ditahan selama 6 bulan serta dokumen disita. Setelah dipulangkan oleh satgas TPPO BP3MI, korban mengalami depresi dan membutuhkan bantuan reintegrasi sosial.',
    dampakKorban: ['Depresi sedang', 'Kerugian finansial berat', 'Kehilangan dokumen kependudukan'],

    tingkatUrgensi: 'Sedang',
    statusPenanganan: 'Reintegrasi & Pemulihan',
    petugasPendamping: 'Yosefina R. (Bidang PPPA)',
    layananDibutuhkan: ['Pemulihan Psikososial', 'Bantuan Administrasi Kependudukan', 'Pelatihan Keterampilan Usaha Dinas PPPA'],
    riwayatPenanganan: [
      {
        id: 'CAT-201',
        tanggal: '2026-02-23',
        petugas: 'Yosefina R.',
        instansi: 'Dinas PMDP3A Nagekeo',
        tindakan: 'Penerimaan Kepulangan Korban & Registrasi Kasus TPPO',
        hasilDanCatatan: 'Koordinasi dengan Disnakertrans Nagekeo dan Dukcapil untuk pembaharuan KTP/KK korban.'
      },
      {
        id: 'CAT-202',
        tanggal: '2026-03-02',
        petugas: 'Tim Psikolog Mitra PPPA',
        instansi: 'UPTD PPA Nagekeo',
        tindakan: 'Sesi Konseling Pemulihan Psikologis 1',
        hasilDanCatatan: 'Korban menunjukkan perkembangan positif, mulai terbuka berkomunikasi dengan keluarga.'
      }
    ]
  },
  {
    id: 'KASUS-2026-004',
    nomorRegistrasi: 'REG/PPA-NGK/2026/03/024',
    tanggalLapor: '2026-03-10',
    tanggalKejadian: '2026-03-08',
    kecamatanTKP: 'Nangaroro',
    desaKelurahanTKP: 'Woewutu',
    tempatKejadian: 'Rumah Tangga (KDRT)',
    namaPelapor: 'Silvester K. (Paman Korban)',
    hubunganPelaporDenganKorban: 'Saudara / Keluarga Dekat',
    kontakPelapor: '0852-3344-9911',

    namaKorban: 'Gabriel S. (Inisial An. GS)',
    namaSamaran: 'An. GS (8 th)',
    nikKorban: '5316051206180004',
    jenisKelaminKorban: 'Laki-laki',
    usiaKorban: 8,
    kategoriKorban: 'Anak Laki-Laki',
    pendidikanKorban: 'SD Kelas II',
    pekerjaanKorban: 'Pelajar',
    alamatKorban: 'Desa Woewutu, Kec. Nangaroro',
    kecamatanKorban: 'Nangaroro',
    disabilitas: false,

    namaPelaku: 'Bonaventura S.',
    usiaPelaku: 39,
    jenisKelaminPelaku: 'Laki-laki',
    hubunganPelaku: 'Orang Tua / Wali',
    pekerjaanPelaku: 'Petani',
    domisiliPelaku: 'Desa Woewutu, Nangaroro',

    bentukKekerasan: ['Kekerasan Fisik', 'Penelantaran'],
    ringkasanKronologi:
      'Anak laki-laki usia 8 tahun sering mendapat perlakuan kasar dan dipukul dengan rotan oleh ayah kandung karena dianggap lamban bekerja di kebun, hingga tubuh korban penuh bekas luka cambukan dan anak takut pulang ke rumah.',
    dampakKorban: ['Luka lecet dan lebam di punggung dan kaki', 'Trauma emosional mendalam', 'Bolos sekolah'],

    tingkatUrgensi: 'Tinggi',
    statusPenanganan: 'Rumah Aman / Shelter',
    petugasPendamping: 'Katarina E. & Tim Sakti Peksos Nagekeo',
    layananDibutuhkan: ['Pengobatan medis di Puskesmas Nangaroro', 'Penempatan sementara di rumah keluarga aman', 'Mediasi & Konseling Pengasuhan Keluarga'],
    riwayatPenanganan: [
      {
        id: 'CAT-301',
        tanggal: '2026-03-10',
        petugas: 'Sakti Peksos & PPA',
        instansi: 'UPTD PPA Nagekeo',
        tindakan: 'Evakuasi & Penyelamatan Anak',
        hasilDanCatatan: 'Anak diamankan ke rumah paman di desa tetangga. Telah dilakukan pengobatan luka.'
      },
      {
        id: 'CAT-302',
        tanggal: '2026-03-14',
        petugas: 'Babinsa, Bhabinkamtibmas, Staf PPPA',
        instansi: 'Kecamatan Nangaroro',
        tindakan: 'Mediasi dan Surat Perjanjian Pengasuhan Tertulis',
        hasilDanCatatan: 'Orang tua menandatangani surat peringatan keras dengan komitmen penghentian kekerasan serta pengawasan berkala aparat desa.'
      }
    ]
  },
  {
    id: 'KASUS-2026-005',
    nomorRegistrasi: 'REG/PPA-NGK/2026/03/031',
    tanggalLapor: '2026-03-18',
    tanggalKejadian: '2026-03-17',
    kecamatanTKP: 'Keo Tengah',
    desaKelurahanTKP: 'Kotowuji Barat',
    tempatKejadian: 'Sekolah / Satuan Pendidikan',
    namaPelapor: 'Ibu Guru Martha (Wali Kelas)',
    hubunganPelaporDenganKorban: 'Tenaga Pendidik / Guru',
    kontakPelapor: '0812-7788-2233',

    namaKorban: 'Clara V. (Inisial An. CV)',
    namaSamaran: 'An. CV (11 th - Disabilitas Rungu)',
    nikKorban: '5316065502150001',
    jenisKelaminKorban: 'Perempuan',
    usiaKorban: 11,
    kategoriKorban: 'Disabilitas / Rentan',
    pendidikanKorban: 'SD',
    pekerjaanKorban: 'Pelajar',
    alamatKorban: 'Desa Kotowuji Barat, Kec. Keo Tengah',
    kecamatanKorban: 'Keo Tengah',
    disabilitas: true,
    jenisDisabilitas: 'Disabilitas Pendengaran (Tunarungu)',

    namaPelaku: 'Tersangka Remaja L.',
    usiaPelaku: 16,
    jenisKelaminPelaku: 'Laki-laki',
    hubunganPelaku: 'Tetangga',
    pekerjaanPelaku: 'Pelajar',
    domisiliPelaku: 'Keo Tengah',

    bentukKekerasan: ['Kekerasan Seksual', 'Eksploitasi Anak'],
    ringkasanKronologi:
      'Korban yang menyandang disabilitas rungu dieksploitasi secara seksual oleh pelaku di lorong sepi dekat sekolah. Korban bercerita melalui bahasa isyarat dan coretan gambar kepada wali kelas bahwa ada perlakuan tidak pantas pada tubuhnya.',
    dampakKorban: ['Rasa takut berlebihan', 'Isolasi diri dari teman sebaya'],

    tingkatUrgensi: 'Darurat',
    statusPenanganan: 'Pendampingan Hukum & Kepolisian',
    petugasPendamping: 'Yohanes S. & Pendamping Juru Bahasa Isyarat',
    layananDibutuhkan: ['Visum Medis di RSUD Aeramo', 'Pendamping Juru Bahasa Isyarat dalam BAP', 'Diversi Hukum Sesuai UU SPPA'],
    riwayatPenanganan: [
      {
        id: 'CAT-401',
        tanggal: '2026-03-18',
        petugas: 'Yohanes S.',
        instansi: 'UPTD PPA Nagekeo',
        tindakan: 'Respon Cepat Aduan Guru',
        hasilDanCatatan: 'Tim langsung bergerak ke Keo Tengah bersama penerjemah bahasa isyarat.'
      },
      {
        id: 'CAT-402',
        tanggal: '2026-03-19',
        petugas: 'dr. Spesialis Forensik RSUD Aeramo',
        instansi: 'RSUD Aeramo',
        tindakan: 'Pemeriksaan Visum',
        hasilDanCatatan: 'Hasil visum diserahkan ke penyidik Unit PPA Polres Nagekeo untuk proses diversi anak berhadapan dengan hukum (ABH).'
      }
    ]
  },
  {
    id: 'KASUS-2026-006',
    nomorRegistrasi: 'REG/PPA-NGK/2026/04/035',
    tanggalLapor: '2026-04-02',
    tanggalKejadian: '2026-03-29',
    kecamatanTKP: 'Wolowae',
    desaKelurahanTKP: 'Tendatoto',
    tempatKejadian: 'Rumah Tangga (KDRT)',
    namaPelapor: 'Bernadetha F. (Korban Sendiri)',
    hubunganPelaporDenganKorban: 'Korban Langsung',
    kontakPelapor: '0821-6677-1122',

    namaKorban: 'Bernadetha F. (Inisial BF)',
    namaSamaran: 'Ny. BF (28 th)',
    nikKorban: '5316074404980005',
    jenisKelaminKorban: 'Perempuan',
    usiaKorban: 28,
    kategoriKorban: 'Perempuan Dewasa',
    pendidikanKorban: 'D3',
    pekerjaanKorban: 'Honorer Desa',
    alamatKorban: 'Desa Tendatoto, Kec. Wolowae',
    kecamatanKorban: 'Wolowae',
    disabilitas: false,

    namaPelaku: 'Petrus K.',
    usiaPelaku: 31,
    jenisKelaminPelaku: 'Laki-laki',
    hubunganPelaku: 'Suami / Pasangan',
    pekerjaanPelaku: 'Wiraswasta',
    domisiliPelaku: 'Desa Tendatoto, Wolowae',

    bentukKekerasan: ['Penelantaran', 'Kekerasan Psikis'],
    ringkasanKronologi:
      'Korban bersama dua balitanya ditinggalkan oleh suami selama lebih dari 8 bulan tanpa nafkah lahir, uang belanja, maupun kabar. Korban mengalami intimidasi verbal dan teror lewat pesan WhatsApp saat meminta tanggung jawab nafkah anak.',
    dampakKorban: ['Kesulitan ekonomi pemenuhan gizi anak', 'Tekanan mental dan kecemasan'],

    tingkatUrgensi: 'Sedang',
    statusPenanganan: 'Mediasi / Restoratif',
    petugasPendamping: 'Yosefina R. (Bidang PPPA)',
    layananDibutuhkan: ['Mediasi Kekeluargaan', 'Bantuan Sosial Ketahanan Pangan Anak', 'Konseling Pasangan'],
    riwayatPenanganan: [
      {
        id: 'CAT-501',
        tanggal: '2026-04-02',
        petugas: 'Yosefina R.',
        instansi: 'Bidang PPPA Nagekeo',
        tindakan: 'Asesmen Kasus Penelantaran',
        hasilDanCatatan: 'Pemanggilan pihak keluarga besar kedua belah pihak untuk mediasi adat dan formal.'
      }
    ]
  }
];
