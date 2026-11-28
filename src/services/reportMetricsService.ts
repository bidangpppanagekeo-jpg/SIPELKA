import {
  KasusKekerasan,
  KecamatanNagekeo,
  BentukKekerasan,
  KategoriKorban,
  PegawaiSIPELKA,
  DataKorbanItem,
  DataPelakuItem
} from '../types';

export const REPORT_KECAMATAN_ORDER: KecamatanNagekeo[] = [
  'Aesesa',
  'Aesesa Selatan',
  'Boawae',
  'Nangaroro',
  'Wolowae',
  'Keo Tengah',
  'Mauponggo'
];

export interface GenderAgeGroupCounts {
  dewasaP: number;
  dewasaL: number;
  anakP: number;
  anakL: number;
  total: number;
}

export interface KorbanPelakuKecamatanRow {
  kecamatan: KecamatanNagekeo;
  jumlahKasus: number;
  korban: GenderAgeGroupCounts;
  pelaku: GenderAgeGroupCounts;
}

export interface JenisKasusDemografiCounts {
  perempuanDewasa: number;
  anakL: number;
  anakP: number;
}

export interface JenisKasusKecamatanRow {
  no: number;
  kecamatan: KecamatanNagekeo;
  fisik: JenisKasusDemografiCounts;
  psikis: JenisKasusDemografiCounts;
  seksual: JenisKasusDemografiCounts;
  penelantaran: JenisKasusDemografiCounts;
  tppo: JenisKasusDemografiCounts;
  jumlahKasus: JenisKasusDemografiCounts;
  total: number;
  keterangan: string;
}

export interface SummaryCountItem {
  no: number;
  label: string;
  jumlah: number;
}

export interface OfficialReportSummaryData {
  korbanPelakuRows: KorbanPelakuKecamatanRow[];
  korbanPelakuTotals: {
    jumlahKasus: number;
    korban: GenderAgeGroupCounts;
    pelaku: GenderAgeGroupCounts;
  };
  jenisKasusRows: JenisKasusKecamatanRow[];
  jenisKasusTotals: {
    fisik: JenisKasusDemografiCounts;
    psikis: JenisKasusDemografiCounts;
    seksual: JenisKasusDemografiCounts;
    penelantaran: JenisKasusDemografiCounts;
    tppo: JenisKasusDemografiCounts;
    jumlahKasus: JenisKasusDemografiCounts;
    total: number;
  };
  tempatKejadianRows: SummaryCountItem[];
  tempatKejadianTotal: number;
  hubunganKorbanRows: SummaryCountItem[];
  hubunganKorbanTotal: number;
  penyelesaianRows: SummaryCountItem[];
  penyelesaianTotal: number;
}

export function getCaseVictims(c: KasusKekerasan): DataKorbanItem[] {
  if (c.daftarKorban && c.daftarKorban.length > 0) {
    return c.daftarKorban;
  }
  return [
    {
      namaKorban: c.namaKorban,
      namaSamaran: c.namaSamaran,
      nikKorban: c.nikKorban,
      tempatLahirKorban: c.tempatLahirKorban,
      tanggalLahirKorban: c.tanggalLahirKorban,
      jenisKelaminKorban: c.jenisKelaminKorban,
      usiaKorban: c.usiaKorban,
      kategoriKorban: c.kategoriKorban,
      pendidikanKorban: c.pendidikanKorban,
      pekerjaanKorban: c.pekerjaanKorban,
      alamatKorban: c.alamatKorban,
      kecamatanKorban: c.kecamatanKorban,
      desaKelurahanKorban: c.desaKelurahanKorban,
      rtRwKorban: c.rtRwKorban,
      disabilitas: c.disabilitas,
      jenisDisabilitas: c.jenisDisabilitas
    }
  ];
}

export function getCasePerpetrators(c: KasusKekerasan): DataPelakuItem[] {
  if (c.daftarPelaku && c.daftarPelaku.length > 0) {
    return c.daftarPelaku;
  }
  return [
    {
      namaPelaku: c.namaPelaku,
      tempatLahirPelaku: c.tempatLahirPelaku,
      tanggalLahirPelaku: c.tanggalLahirPelaku,
      usiaPelaku: c.usiaPelaku,
      jenisKelaminPelaku: c.jenisKelaminPelaku,
      hubunganPelaku: c.hubunganPelaku,
      pekerjaanPelaku: c.pekerjaanPelaku,
      domisiliPelaku: c.domisiliPelaku
    }
  ];
}

function isVictimChild(k: DataKorbanItem): boolean {
  return (
    (k.usiaKorban > 0 && k.usiaKorban < 18) ||
    k.kategoriKorban === 'Anak Perempuan' ||
    k.kategoriKorban === 'Anak Laki-Laki'
  );
}

function isPerpetratorChild(p: DataPelakuItem): boolean {
  return typeof p.usiaPelaku === 'number' && p.usiaPelaku > 0 && p.usiaPelaku < 18;
}

function emptyGenderAgeGroup(): GenderAgeGroupCounts {
  return { dewasaP: 0, dewasaL: 0, anakP: 0, anakL: 0, total: 0 };
}

function emptyDemografiCounts(): JenisKasusDemografiCounts {
  return { perempuanDewasa: 0, anakL: 0, anakP: 0 };
}

function addVictimToDemografi(counts: JenisKasusDemografiCounts, k: DataKorbanItem) {
  const child = isVictimChild(k);
  const isMale = k.jenisKelaminKorban === 'Laki-laki';
  if (child) {
    if (isMale) counts.anakL += 1;
    else counts.anakP += 1;
  } else {
    counts.perempuanDewasa += 1;
  }
}

function classifyTempatKejadian(tempat: string): 'Rumah' | 'Sekolah' | 'Kebun/Sawah' | 'Lainnya' {
  const t = (tempat || '').toLowerCase();
  if (t.includes('rumah')) return 'Rumah';
  if (t.includes('sekolah') || t.includes('pendidikan')) return 'Sekolah';
  if (t.includes('kebun') || t.includes('sawah') || t.includes('ladang')) return 'Kebun/Sawah';
  return 'Lainnya';
}

function classifyHubunganPelaku(
  hubungan: string
): 'Ortu/Keluarga' | 'Guru' | 'Teman/Pacar' | 'Tetangga' | 'Lainnya' {
  const h = (hubungan || '').toLowerCase();
  if (
    h.includes('orang tua') ||
    h.includes('ortu') ||
    h.includes('wali') ||
    h.includes('suami') ||
    h.includes('istri') ||
    h.includes('pasangan') ||
    h.includes('keluarga') ||
    h.includes('saudara') ||
    h.includes('ayah') ||
    h.includes('ibu') ||
    h.includes('paman') ||
    h.includes('kakek')
  ) {
    return 'Ortu/Keluarga';
  }
  if (h.includes('guru') || h.includes('pendidik') || h.includes('dosen')) {
    return 'Guru';
  }
  if (h.includes('teman') || h.includes('pacar')) {
    return 'Teman/Pacar';
  }
  if (h.includes('tetangga')) {
    return 'Tetangga';
  }
  return 'Lainnya';
}

function classifyPenyelesaian(
  c: KasusKekerasan
): 'Pengadilan' | 'Kejaksaan' | 'Polisi' | 'UPTD' | 'Kekeluargaan' | 'Didiamkan' {
  const historyText = (c.riwayatPenanganan || [])
    .map((r) => `${r.tindakan || ''} ${r.hasilDanCatatan || ''} ${r.statusLayanan || ''}`)
    .join(' ')
    .toLowerCase();
  const status = (c.statusPenanganan || '').toLowerCase();

  if (historyText.includes('pengadilan') || historyText.includes('vonis') || historyText.includes('sidang')) {
    return 'Pengadilan';
  }
  if (historyText.includes('kejaksaan') || historyText.includes('p21')) {
    return 'Kejaksaan';
  }
  if (status.includes('hukum') || status.includes('kepolisian')) {
    return 'Polisi';
  }
  if (status.includes('mediasi') || status.includes('restoratif') || historyText.includes('kekeluargaan')) {
    return 'Kekeluargaan';
  }
  if (historyText.includes('didiamkan') || historyText.includes('dicabut')) {
    return 'Didiamkan';
  }
  return 'UPTD';
}

export function getMatrixCounts(cases: KasusKekerasan[]) {
  const getMatrixCount = (bentuk: BentukKekerasan, kat: KategoriKorban) => {
    let total = 0;
    cases.forEach((c) => {
      if (!c.bentukKekerasan.includes(bentuk)) return;
      const victims = getCaseVictims(c);
      victims.forEach((v) => {
        if (v.kategoriKorban === kat) total += 1;
      });
    });
    return total;
  };

  const getBentukTotal = (bentuk: BentukKekerasan) => {
    let total = 0;
    cases.forEach((c) => {
      if (!c.bentukKekerasan.includes(bentuk)) return;
      total += getCaseVictims(c).length;
    });
    return total;
  };

  const getKategoriTotal = (kat: KategoriKorban) => {
    let total = 0;
    cases.forEach((c) => {
      getCaseVictims(c).forEach((v) => {
        if (v.kategoriKorban === kat) total += 1;
      });
    });
    return total;
  };

  const totalKorbanTerlayani = cases.reduce((sum, c) => sum + getCaseVictims(c).length, 0);

  return {
    getMatrixCount,
    getBentukTotal,
    getKategoriTotal,
    totalKorbanTerlayani
  };
}

export function computeOfficialReportSummary(cases: KasusKekerasan[]): OfficialReportSummaryData {
  // Tabel 2: Jumlah Korban dan Jumlah Pelaku per Kecamatan
  const korbanPelakuRows: KorbanPelakuKecamatanRow[] = REPORT_KECAMATAN_ORDER.map((kec) => {
    const kecCases = cases.filter((c) => c.kecamatanTKP === kec);
    const korban = emptyGenderAgeGroup();
    const pelaku = emptyGenderAgeGroup();

    kecCases.forEach((c) => {
      getCaseVictims(c).forEach((v) => {
        const child = isVictimChild(v);
        const isFemale = v.jenisKelaminKorban !== 'Laki-laki';
        if (child) {
          if (isFemale) korban.anakP += 1;
          else korban.anakL += 1;
        } else {
          if (isFemale) korban.dewasaP += 1;
          else korban.dewasaL += 1;
        }
        korban.total += 1;
      });

      getCasePerpetrators(c).forEach((p) => {
        const child = isPerpetratorChild(p);
        const isFemale = p.jenisKelaminPelaku === 'Perempuan';
        if (child) {
          if (isFemale) pelaku.anakP += 1;
          else pelaku.anakL += 1;
        } else {
          if (isFemale) pelaku.dewasaP += 1;
          else pelaku.dewasaL += 1;
        }
        pelaku.total += 1;
      });
    });

    return {
      kecamatan: kec,
      jumlahKasus: kecCases.length,
      korban,
      pelaku
    };
  });

  const korbanPelakuTotals = korbanPelakuRows.reduce(
    (acc, row) => {
      acc.jumlahKasus += row.jumlahKasus;
      acc.korban.dewasaP += row.korban.dewasaP;
      acc.korban.dewasaL += row.korban.dewasaL;
      acc.korban.anakP += row.korban.anakP;
      acc.korban.anakL += row.korban.anakL;
      acc.korban.total += row.korban.total;
      acc.pelaku.dewasaP += row.pelaku.dewasaP;
      acc.pelaku.dewasaL += row.pelaku.dewasaL;
      acc.pelaku.anakP += row.pelaku.anakP;
      acc.pelaku.anakL += row.pelaku.anakL;
      acc.pelaku.total += row.pelaku.total;
      return acc;
    },
    {
      jumlahKasus: 0,
      korban: emptyGenderAgeGroup(),
      pelaku: emptyGenderAgeGroup()
    }
  );

  // Tabel 3: Jenis Kasus Kekerasan per Kecamatan
  const jenisKasusRows: JenisKasusKecamatanRow[] = REPORT_KECAMATAN_ORDER.map((kec, idx) => {
    const kecCases = cases.filter((c) => c.kecamatanTKP === kec);
    const fisik = emptyDemografiCounts();
    const psikis = emptyDemografiCounts();
    const seksual = emptyDemografiCounts();
    const penelantaran = emptyDemografiCounts();
    const tppo = emptyDemografiCounts();
    const jumlahKasus = emptyDemografiCounts();
    let eksploitasiCount = 0;
    let kbsgCount = 0;

    kecCases.forEach((c) => {
      const victims = getCaseVictims(c);
      victims.forEach((v) => {
        addVictimToDemografi(jumlahKasus, v);
        if (c.bentukKekerasan.includes('Kekerasan Fisik')) addVictimToDemografi(fisik, v);
        if (c.bentukKekerasan.includes('Kekerasan Psikis')) addVictimToDemografi(psikis, v);
        if (c.bentukKekerasan.includes('Kekerasan Seksual')) addVictimToDemografi(seksual, v);
        if (c.bentukKekerasan.includes('Penelantaran')) addVictimToDemografi(penelantaran, v);
        if (c.bentukKekerasan.includes('Tindak Pidana Perdagangan Orang (TPPO)'))
          addVictimToDemografi(tppo, v);
      });
      if (c.bentukKekerasan.includes('Eksploitasi Anak')) eksploitasiCount += 1;
      if (c.bentukKekerasan.includes('Kekerasan Berbasis Siber (KBSG)')) kbsgCount += 1;
    });

    const notes: string[] = [];
    if (eksploitasiCount > 0) notes.push(`Eksploitasi Anak: ${eksploitasiCount}`);
    if (kbsgCount > 0) notes.push(`KBSG: ${kbsgCount}`);

    return {
      no: idx + 1,
      kecamatan: kec,
      fisik,
      psikis,
      seksual,
      penelantaran,
      tppo,
      jumlahKasus,
      total: jumlahKasus.perempuanDewasa + jumlahKasus.anakL + jumlahKasus.anakP,
      keterangan: notes.join('; ')
    };
  });

  const jenisKasusTotals = jenisKasusRows.reduce(
    (acc, row) => {
      (['fisik', 'psikis', 'seksual', 'penelantaran', 'tppo', 'jumlahKasus'] as const).forEach(
        (key) => {
          acc[key].perempuanDewasa += row[key].perempuanDewasa;
          acc[key].anakL += row[key].anakL;
          acc[key].anakP += row[key].anakP;
        }
      );
      acc.total += row.total;
      return acc;
    },
    {
      fisik: emptyDemografiCounts(),
      psikis: emptyDemografiCounts(),
      seksual: emptyDemografiCounts(),
      penelantaran: emptyDemografiCounts(),
      tppo: emptyDemografiCounts(),
      jumlahKasus: emptyDemografiCounts(),
      total: 0
    }
  );

  // Sub-tabel Tempat Kejadian
  const tempatMap: Record<'Rumah' | 'Sekolah' | 'Kebun/Sawah' | 'Lainnya', number> = {
    Rumah: 0,
    Sekolah: 0,
    'Kebun/Sawah': 0,
    Lainnya: 0
  };
  cases.forEach((c) => {
    tempatMap[classifyTempatKejadian(c.tempatKejadian)] += 1;
  });
  const tempatKejadianRows: SummaryCountItem[] = [
    { no: 1, label: 'Rumah', jumlah: tempatMap.Rumah },
    { no: 2, label: 'Sekolah', jumlah: tempatMap.Sekolah },
    { no: 3, label: 'Kebun/Sawah', jumlah: tempatMap['Kebun/Sawah'] },
    { no: 4, label: 'Lainnya', jumlah: tempatMap.Lainnya }
  ];
  const tempatKejadianTotal = tempatKejadianRows.reduce((s, r) => s + r.jumlah, 0);

  // Sub-tabel Hubungan dengan Korban
  const hubunganMap: Record<
    'Ortu/Keluarga' | 'Guru' | 'Teman/Pacar' | 'Tetangga' | 'Lainnya',
    number
  > = {
    'Ortu/Keluarga': 0,
    Guru: 0,
    'Teman/Pacar': 0,
    Tetangga: 0,
    Lainnya: 0
  };
  cases.forEach((c) => {
    getCasePerpetrators(c).forEach((p) => {
      hubunganMap[classifyHubunganPelaku(p.hubunganPelaku)] += 1;
    });
  });
  const hubunganKorbanRows: SummaryCountItem[] = [
    { no: 1, label: 'Ortu/Keluarga', jumlah: hubunganMap['Ortu/Keluarga'] },
    { no: 2, label: 'Guru', jumlah: hubunganMap.Guru },
    { no: 3, label: 'Teman/Pacar', jumlah: hubunganMap['Teman/Pacar'] },
    { no: 4, label: 'Tetangga', jumlah: hubunganMap.Tetangga },
    { no: 5, label: 'Lainnya', jumlah: hubunganMap.Lainnya }
  ];
  const hubunganKorbanTotal = hubunganKorbanRows.reduce((s, r) => s + r.jumlah, 0);

  // Sub-tabel Penyelesaian
  const penyelesaianMap: Record<
    'Pengadilan' | 'Kejaksaan' | 'Polisi' | 'UPTD' | 'Kekeluargaan' | 'Didiamkan',
    number
  > = {
    Pengadilan: 0,
    Kejaksaan: 0,
    Polisi: 0,
    UPTD: 0,
    Kekeluargaan: 0,
    Didiamkan: 0
  };
  cases.forEach((c) => {
    penyelesaianMap[classifyPenyelesaian(c)] += 1;
  });
  const penyelesaianRows: SummaryCountItem[] = [
    { no: 1, label: 'Pengadilan', jumlah: penyelesaianMap.Pengadilan },
    { no: 2, label: 'Kejaksaan', jumlah: penyelesaianMap.Kejaksaan },
    { no: 3, label: 'Polisi', jumlah: penyelesaianMap.Polisi },
    { no: 4, label: 'UPTD', jumlah: penyelesaianMap.UPTD },
    { no: 5, label: 'Kekeluargaan', jumlah: penyelesaianMap.Kekeluargaan },
    { no: 6, label: 'Didiamkan', jumlah: penyelesaianMap.Didiamkan }
  ];
  const penyelesaianTotal = penyelesaianRows.reduce((s, r) => s + r.jumlah, 0);

  return {
    korbanPelakuRows,
    korbanPelakuTotals,
    jenisKasusRows,
    jenisKasusTotals,
    tempatKejadianRows,
    tempatKejadianTotal,
    hubunganKorbanRows,
    hubunganKorbanTotal,
    penyelesaianRows,
    penyelesaianTotal
  };
}

export function resolveSignatories(pegawaiList: PegawaiSIPELKA[], kasus?: KasusKekerasan) {
  const activeKadis =
    (kasus?.kepalaDinasId ? pegawaiList.find((p) => p.id === kasus.kepalaDinasId) : undefined) ||
    pegawaiList.find((p) => p.kategori === 'Kepala Dinas' && p.status === 'Aktif') ||
    pegawaiList.find((p) => p.kategori === 'Kepala Dinas') ||
    pegawaiList.find((p) => p.jabatan?.toLowerCase().includes('kepala dinas') && p.status === 'Aktif') ||
    pegawaiList.find((p) => p.jabatan?.toLowerCase().includes('kepala dinas')) ||
    (kasus?.kepalaDinas ? pegawaiList.find((p) => p.nama === kasus.kepalaDinas) : undefined);

  const activeKabid =
    (kasus?.kepalaBidangId ? pegawaiList.find((p) => p.id === kasus.kepalaBidangId) : undefined) ||
    pegawaiList.find((p) => p.kategori === 'Kepala Bidang' && p.status === 'Aktif') ||
    pegawaiList.find((p) => p.kategori === 'Kepala Bidang') ||
    pegawaiList.find((p) => p.jabatan?.toLowerCase().includes('kepala bidang') && p.status === 'Aktif') ||
    pegawaiList.find((p) => p.jabatan?.toLowerCase().includes('kepala bidang')) ||
    (kasus?.kepalaBidang ? pegawaiList.find((p) => p.nama === kasus.kepalaBidang) : undefined);

  return {
    kadis: {
      nama: activeKadis?.nama || kasus?.kepalaDinas || 'Drs. Gabriel M. Dhey, M.Si',
      jabatan: activeKadis?.jabatan || 'Kepala Dinas PMDP3A Kabupaten Nagekeo',
      nip: activeKadis?.nipOrIdentitas || '19690817 199803 1 009',
      isRegistered: Boolean(activeKadis)
    },
    kabid: {
      nama: activeKabid?.nama || kasus?.kepalaBidang || 'Dra. Bernadetha M. Soa, M.Si',
      jabatan: activeKabid?.jabatan || 'Kepala Bidang Pemberdayaan Perempuan dan Perlindungan Anak',
      nip: activeKabid?.nipOrIdentitas || '19740512 200212 2 004',
      isRegistered: Boolean(activeKabid)
    }
  };
}
