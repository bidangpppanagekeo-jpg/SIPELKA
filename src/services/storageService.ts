import {
  KasusKekerasan,
  PegawaiSIPELKA,
  DataKorbanItem,
  DataPelakuItem,
  CatatanPenanganan,
  FotoDokumentasiKegiatan
} from '../types';
import { sanitizeObjectData, isSafeImageDataUrl } from './securityService';
import {
  readSheetConfigFromFirestore,
  saveSheetConfigToFirestore,
  formatFirestoreErrorForUser
} from './firebaseService';

export interface GoogleSheetConfig {
  sheetUrl: string;
  webhookUrl: string;
  autoSync: boolean;
  lastSyncedAt?: string;
}

export interface LiveSheetDataResult {
  configured: boolean;
  source?: string;
  cases: KasusKekerasan[];
  pegawai: PegawaiSIPELKA[];
  fetchedAt?: string;
  message?: string;
  needsScriptUpdate?: boolean;
}

// ===================== SAFE JSON RESPONSE & CLIENT NORMALIZATION =====================

interface SafeJsonParseResult<T> {
  data: T | null;
  isHtml: boolean;
  rawText: string;
}

async function parseJsonSafely<T>(res: Response): Promise<SafeJsonParseResult<T>> {
  const rawText = await res.text();
  const trimmed = rawText.trim();
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const isHtml =
    contentType.includes('text/html') ||
    trimmed.startsWith('<!') ||
    trimmed.toLowerCase().startsWith('<html') ||
    trimmed.startsWith('<');

  if (isHtml || !trimmed) {
    return { data: null, isHtml, rawText };
  }

  try {
    return { data: JSON.parse(trimmed) as T, isHtml: false, rawText };
  } catch {
    return { data: null, isHtml: false, rawText };
  }
}

function getEnvSheetConfigFallback(): GoogleSheetConfig {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};
  return {
    sheetUrl: (env.VITE_GOOGLE_SHEET_URL || '').trim(),
    webhookUrl: (env.VITE_GOOGLE_SHEET_WEBHOOK_URL || '').trim(),
    autoSync: true
  };
}

function normalizeClientKorbanItem(
  rawItem: Record<string, unknown>,
  fallbackKecamatan: KasusKekerasan['kecamatanKorban']
): DataKorbanItem {
  const usia = Number(rawItem.usiaKorban || 0) || 0;
  const jk = rawItem.jenisKelaminKorban === 'Laki-laki' ? 'Laki-laki' : 'Perempuan';
  const namaKorban = String(rawItem.namaKorban || '').trim();
  const parts = namaKorban.split(/\s+/).filter(Boolean);
  const initials = parts.map((p) => p[0]?.toUpperCase() || '').join('') || 'K';
  const prefix = usia > 0 && usia < 18 ? 'An.' : jk === 'Laki-laki' ? 'Tn.' : 'Ny.';
  const fallbackSamaran = `${prefix} ${initials}${usia > 0 ? ` (${usia} th)` : ''}`;
  const kecamatanKorban = (String(rawItem.kecamatanKorban || fallbackKecamatan || 'Aesesa').trim() ||
    'Aesesa') as KasusKekerasan['kecamatanKorban'];
  const desaKelurahanKorban = rawItem.desaKelurahanKorban ? String(rawItem.desaKelurahanKorban).trim() : '';
  const rtRwKorban = rawItem.rtRwKorban ? String(rawItem.rtRwKorban).trim() : '';
  const fallbackAlamat = `${rtRwKorban ? `RT/RW ${rtRwKorban}, ` : ''}${desaKelurahanKorban ? `${desaKelurahanKorban}, ` : ''}Kec. ${kecamatanKorban}`;

  return {
    namaKorban,
    namaSamaran: String(rawItem.namaSamaran || fallbackSamaran).trim(),
    nikKorban: rawItem.nikKorban ? String(rawItem.nikKorban) : '',
    tempatLahirKorban: rawItem.tempatLahirKorban ? String(rawItem.tempatLahirKorban).trim() : '',
    tanggalLahirKorban: rawItem.tanggalLahirKorban ? String(rawItem.tanggalLahirKorban).slice(0, 10) : '',
    jenisKelaminKorban: jk,
    usiaKorban: usia,
    kategoriKorban: (String(
      rawItem.kategoriKorban ||
        (usia > 0 && usia < 18 ? (jk === 'Laki-laki' ? 'Anak Laki-Laki' : 'Anak Perempuan') : 'Perempuan Dewasa')
    ).trim()) as KasusKekerasan['kategoriKorban'],
    pendidikanKorban: String(rawItem.pendidikanKorban || '-').trim(),
    pekerjaanKorban: String(rawItem.pekerjaanKorban || '-').trim(),
    alamatKorban: String(rawItem.alamatKorban || fallbackAlamat || '-').trim(),
    kecamatanKorban,
    desaKelurahanKorban,
    rtRwKorban,
    disabilitas: Boolean(rawItem.disabilitas),
    jenisDisabilitas: rawItem.jenisDisabilitas ? String(rawItem.jenisDisabilitas) : ''
  };
}

function normalizeClientPelakuItem(rawItem: Record<string, unknown>): DataPelakuItem {
  return {
    namaPelaku: String(rawItem.namaPelaku || '-').trim(),
    tempatLahirPelaku: rawItem.tempatLahirPelaku ? String(rawItem.tempatLahirPelaku).trim() : '',
    tanggalLahirPelaku: rawItem.tanggalLahirPelaku ? String(rawItem.tanggalLahirPelaku).slice(0, 10) : '',
    usiaPelaku: rawItem.usiaPelaku ? Number(rawItem.usiaPelaku) : undefined,
    jenisKelaminPelaku: rawItem.jenisKelaminPelaku === 'Perempuan' ? 'Perempuan' : 'Laki-laki',
    hubunganPelaku: (String(rawItem.hubunganPelaku || 'Lainnya').trim() || 'Lainnya') as KasusKekerasan['hubunganPelaku'],
    pekerjaanPelaku: rawItem.pekerjaanPelaku ? String(rawItem.pekerjaanPelaku) : '',
    domisiliPelaku: rawItem.domisiliPelaku ? String(rawItem.domisiliPelaku) : ''
  };
}

function normalizeClientFotoList(rawFotos: unknown, prefix: string): FotoDokumentasiKegiatan[] {
  if (!Array.isArray(rawFotos)) return [];
  return rawFotos
    .filter((f): f is Record<string, unknown> => Boolean(f && typeof f === 'object'))
    .filter((f) => isSafeImageDataUrl(f.dataUrl))
    .map((f, fIdx) => ({
      id: String(f.id || `${prefix}-${fIdx}`).trim(),
      namaFile: String(f.namaFile || `dokumentasi_${fIdx + 1}.jpg`).trim(),
      dataUrl: String(f.dataUrl).trim(),
      uploadedAt: f.uploadedAt ? String(f.uploadedAt) : undefined
    }));
}

function normalizeClientRiwayatItem(rawItem: Record<string, unknown>, idx: number): CatatanPenanganan {
  const fotoDokumentasi = normalizeClientFotoList(rawItem.fotoDokumentasi, `FOTO-${idx}`);

  return {
    id: String(rawItem.id || `CAT-SHEET-${idx + 1}`).trim(),
    tanggal: String(rawItem.tanggal || new Date().toISOString().slice(0, 10)).slice(0, 10),
    petugas: String(rawItem.petugas || '-').trim(),
    petugasId: rawItem.petugasId ? String(rawItem.petugasId).trim() : undefined,
    kategoriPetugas: rawItem.kategoriPetugas
      ? (String(rawItem.kategoriPetugas).trim() as CatatanPenanganan['kategoriPetugas'])
      : undefined,
    instansi: String(rawItem.instansi || 'UPTD PPA Dinas PMDP3A Nagekeo').trim(),
    tindakan: String(rawItem.tindakan || '-').trim(),
    hasilDanCatatan: String(rawItem.hasilDanCatatan || '-').trim(),
    statusLayanan: rawItem.statusLayanan
      ? (String(rawItem.statusLayanan).trim() as CatatanPenanganan['statusLayanan'])
      : undefined,
    fotoDokumentasi: fotoDokumentasi.length > 0 ? fotoDokumentasi : undefined
  };
}

function normalizeClientCaseRecord(raw: Record<string, unknown>, idx: number): KasusKekerasan {
  const kecamatanTKP = (String(raw.kecamatanTKP || 'Aesesa').trim() || 'Aesesa') as KasusKekerasan['kecamatanTKP'];
  const primaryKorban = normalizeClientKorbanItem(raw, kecamatanTKP);
  const daftarKorban =
    Array.isArray(raw.daftarKorban) && raw.daftarKorban.length > 0
      ? raw.daftarKorban
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item) => normalizeClientKorbanItem(item, kecamatanTKP))
      : [primaryKorban];
  const finalKorbanList = daftarKorban.length > 0 ? daftarKorban : [primaryKorban];
  const firstKorban = finalKorbanList[0];
  const jumlahKorban = Math.max(Number(raw.jumlahKorban || 0) || 0, finalKorbanList.length, 1);

  const primaryPelaku = normalizeClientPelakuItem(raw);
  const daftarPelaku =
    Array.isArray(raw.daftarPelaku) && raw.daftarPelaku.length > 0
      ? raw.daftarPelaku
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item) => normalizeClientPelakuItem(item))
      : [primaryPelaku];
  const finalPelakuList = daftarPelaku.length > 0 ? daftarPelaku : [primaryPelaku];
  const firstPelaku = finalPelakuList[0];
  const jumlahPelaku = Math.max(Number(raw.jumlahPelaku || 0) || 0, finalPelakuList.length, 1);

  const nomorRegistrasi = String(raw.nomorRegistrasi || `REG/PPA-NGK/SHEET/${idx + 1}`).trim();

  const toList = (val: unknown, fallback: string[] = []): string[] =>
    Array.isArray(val)
      ? val.map((item) => String(item).trim()).filter(Boolean)
      : typeof val === 'string' && val.trim()
      ? val.split(/[,;]/).map((item) => item.trim()).filter(Boolean)
      : fallback;

  return {
    id: String(raw.id || `SHEET-KASUS-${nomorRegistrasi || idx + 1}`),
    nomorRegistrasi,
    tanggalLapor: String(raw.tanggalLapor || new Date().toISOString().slice(0, 10)).slice(0, 10),
    tanggalKejadian: String(raw.tanggalKejadian || raw.tanggalLapor || new Date().toISOString().slice(0, 10)).slice(0, 10),
    kecamatanTKP,
    desaKelurahanTKP: String(raw.desaKelurahanTKP || '-').trim(),
    tempatKejadian: (String(raw.tempatKejadian || 'Rumah Tangga (KDRT)').trim() || 'Rumah Tangga (KDRT)') as KasusKekerasan['tempatKejadian'],
    namaPelapor: String(raw.namaPelapor || '-').trim(),
    hubunganPelaporDenganKorban: String(raw.hubunganPelaporDenganKorban || '-').trim(),
    kontakPelapor: String(raw.kontakPelapor || '-').trim(),
    fotoDokumentasiPengaduan: (() => {
      const fotos = normalizeClientFotoList(raw.fotoDokumentasiPengaduan, `FOTO-LAPOR-${idx}`);
      return fotos.length > 0 ? fotos : undefined;
    })(),
    jumlahKorban,
    daftarKorban: finalKorbanList,
    namaKorban: firstKorban.namaKorban,
    namaSamaran: firstKorban.namaSamaran,
    nikKorban: firstKorban.nikKorban,
    tempatLahirKorban: firstKorban.tempatLahirKorban,
    tanggalLahirKorban: firstKorban.tanggalLahirKorban,
    jenisKelaminKorban: firstKorban.jenisKelaminKorban,
    usiaKorban: firstKorban.usiaKorban,
    kategoriKorban: firstKorban.kategoriKorban,
    pendidikanKorban: firstKorban.pendidikanKorban,
    pekerjaanKorban: firstKorban.pekerjaanKorban,
    alamatKorban: firstKorban.alamatKorban,
    kecamatanKorban: firstKorban.kecamatanKorban,
    desaKelurahanKorban: firstKorban.desaKelurahanKorban,
    rtRwKorban: firstKorban.rtRwKorban,
    disabilitas: firstKorban.disabilitas,
    jenisDisabilitas: firstKorban.jenisDisabilitas,
    jumlahPelaku,
    daftarPelaku: finalPelakuList,
    namaPelaku: firstPelaku.namaPelaku,
    tempatLahirPelaku: firstPelaku.tempatLahirPelaku,
    tanggalLahirPelaku: firstPelaku.tanggalLahirPelaku,
    usiaPelaku: firstPelaku.usiaPelaku,
    jenisKelaminPelaku: firstPelaku.jenisKelaminPelaku,
    hubunganPelaku: firstPelaku.hubunganPelaku,
    pekerjaanPelaku: firstPelaku.pekerjaanPelaku,
    domisiliPelaku: firstPelaku.domisiliPelaku,
    bentukKekerasan: toList(raw.bentukKekerasan, ['Kekerasan Fisik']).map((b) =>
      b === 'Penelantaran Rumah Tangga' ? 'Penelantaran' : b
    ) as KasusKekerasan['bentukKekerasan'],
    ringkasanKronologi: String(raw.ringkasanKronologi || '-').trim(),
    dampakKorban: toList(raw.dampakKorban),
    tingkatUrgensi: (String(raw.tingkatUrgensi || 'Sedang').trim() || 'Sedang') as KasusKekerasan['tingkatUrgensi'],
    statusPenanganan: (String(raw.statusPenanganan || 'Pengaduan Masuk').trim() || 'Pengaduan Masuk') as KasusKekerasan['statusPenanganan'],
    petugasPendamping: String(raw.petugasPendamping || '-').trim(),
    petugasPendampingId: raw.petugasPendampingId ? String(raw.petugasPendampingId) : undefined,
    adminSipelka: raw.adminSipelka ? String(raw.adminSipelka) : undefined,
    adminSipelkaId: raw.adminSipelkaId ? String(raw.adminSipelkaId) : undefined,
    kepalaDinas: raw.kepalaDinas ? String(raw.kepalaDinas) : undefined,
    kepalaDinasId: raw.kepalaDinasId ? String(raw.kepalaDinasId) : undefined,
    kepalaBidang: raw.kepalaBidang ? String(raw.kepalaBidang) : undefined,
    kepalaBidangId: raw.kepalaBidangId ? String(raw.kepalaBidangId) : undefined,
    petugasPolres: raw.petugasPolres ? String(raw.petugasPolres) : undefined,
    petugasPolresId: raw.petugasPolresId ? String(raw.petugasPolresId) : undefined,
    tenagaMedis: raw.tenagaMedis ? String(raw.tenagaMedis) : undefined,
    tenagaMedisId: raw.tenagaMedisId ? String(raw.tenagaMedisId) : undefined,
    layananDibutuhkan: toList(raw.layananDibutuhkan),
    riwayatPenanganan: Array.isArray(raw.riwayatPenanganan)
      ? raw.riwayatPenanganan
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item, rIdx) => normalizeClientRiwayatItem(item, rIdx))
      : [],
    keteranganTambahan: raw.keteranganTambahan ? String(raw.keteranganTambahan) : ''
  };
}

function normalizeClientPegawaiRecord(raw: Record<string, unknown>, idx: number): PegawaiSIPELKA {
  const statusVal = String(raw.status || 'Aktif').trim();
  return {
    id: String(raw.id || `SHEET-PEG-${idx + 1}`).trim(),
    nama: String(raw.nama || '').trim(),
    nipOrIdentitas: String(raw.nipOrIdentitas || '-').trim(),
    kategori: (String(raw.kategori || 'Tenaga Pendamping Bidang PPPA').trim()) as PegawaiSIPELKA['kategori'],
    jabatan: String(raw.jabatan || '-').trim(),
    instansi: String(raw.instansi || 'Dinas PMDP3A Kab. Nagekeo').trim(),
    telepon: String(raw.telepon || '-').trim(),
    email: raw.email ? String(raw.email).trim() : '',
    keahlian: raw.keahlian ? String(raw.keahlian).trim() : '',
    status: statusVal === 'Non-Aktif' ? 'Non-Aktif' : 'Aktif',
    tanggalBergabung: raw.tanggalBergabung ? String(raw.tanggalBergabung).slice(0, 10) : ''
  };
}

// ===================== LIVE GOOGLE SPREADSHEET CONFIG & FETCH =====================

export async function fetchSheetConfig(): Promise<GoogleSheetConfig> {
  const fallback = getEnvSheetConfigFallback();

  // 1. Utama: Ambil konfigurasi permanen dari Cloud Firestore (berlaku untuk semua pengguna di mana saja)
  try {
    const cloudConfig = await readSheetConfigFromFirestore();
    if (cloudConfig && (cloudConfig.webhookUrl || cloudConfig.sheetUrl)) {
      return cloudConfig;
    }
  } catch (err) {
    console.warn('Membaca konfigurasi dari Firestore gagal, mencoba fallback server/env:', err);
  }

  // 2. Fallback: Ambil dari server Express (/api/sheet-config) atau VITE_* env
  try {
    const res = await fetch(`/api/sheet-config?_ts=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store'
    });
    const parsed = await parseJsonSafely<Partial<GoogleSheetConfig>>(res);
    if (!res.ok || parsed.isHtml || !parsed.data) {
      return fallback;
    }
    return {
      sheetUrl: parsed.data.sheetUrl || fallback.sheetUrl,
      webhookUrl: parsed.data.webhookUrl || fallback.webhookUrl,
      autoSync: typeof parsed.data.autoSync === 'boolean' ? parsed.data.autoSync : true,
      lastSyncedAt: parsed.data.lastSyncedAt
    };
  } catch (err) {
    console.error('Gagal mengambil konfigurasi Google Sheet:', err);
    return fallback;
  }
}

export interface SaveSheetConfigResult {
  config: GoogleSheetConfig;
  persistedOnServer: boolean;
  notice?: string;
}

export async function saveGoogleSheetConfig(config: GoogleSheetConfig): Promise<SaveSheetConfigResult> {
  const normalizedConfig: GoogleSheetConfig = {
    sheetUrl: (config.sheetUrl || '').trim(),
    webhookUrl: (config.webhookUrl || '').trim(),
    autoSync: Boolean(config.autoSync),
    lastSyncedAt: config.lastSyncedAt
  };

  // 1. Simpan permanen ke Cloud Firestore agar berlaku untuk seluruh pengguna di Shared App maupun Dev App
  let savedCloud: GoogleSheetConfig;
  try {
    savedCloud = await saveSheetConfigToFirestore(normalizedConfig);
  } catch (err) {
    throw new Error(formatFirestoreErrorForUser(err));
  }

  // 2. Sinkronisasi best-effort ke backend Express jika sedang berjalan (abaikan 404/405/HTML di hosting statis)
  try {
    await fetch('/api/sheet-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(savedCloud)
    });
  } catch {
    // Tidak masalah jika berjalan di mode statis (Shared App URL)
  }

  return {
    config: savedCloud,
    persistedOnServer: true
  };
}

export async function fetchLatestFromGoogleSheet(configOverride?: GoogleSheetConfig): Promise<LiveSheetDataResult> {
  try {
    try {
      const apiUrl = new URL('/api/sheet-data', window.location.origin);
      apiUrl.searchParams.set('_ts', String(Date.now()));
      if (configOverride?.webhookUrl) {
        apiUrl.searchParams.set('webhookUrl', configOverride.webhookUrl);
      }
      if (configOverride?.sheetUrl) {
        apiUrl.searchParams.set('sheetUrl', configOverride.sheetUrl);
      }

      const res = await fetch(apiUrl.pathname + apiUrl.search, {
        method: 'GET',
        cache: 'no-store'
      });
      const parsed = await parseJsonSafely<Partial<LiveSheetDataResult> & { error?: string }>(res);

      if (res.ok && !parsed.isHtml && parsed.data) {
        return {
          configured: Boolean(parsed.data.configured),
          source: parsed.data.source,
          cases: Array.isArray(parsed.data.cases) ? parsed.data.cases : [],
          pegawai: Array.isArray(parsed.data.pegawai) ? parsed.data.pegawai : [],
          fetchedAt: parsed.data.fetchedAt,
          message: parsed.data.message || parsed.data.error,
          needsScriptUpdate: Boolean(parsed.data.needsScriptUpdate)
        };
      }
    } catch {
      // Abaikan error proxy/hosting statis (misalnya Cloudflare) dan lanjutkan fallback langsung ke Apps Script
    }

    // Fallback langsung ke Apps Script Web App GET jika /api/sheet-data mengembalikan HTML/error (mode statis / Cloudflare)
    const fallbackWebhook = (
      configOverride?.webhookUrl ||
      getEnvSheetConfigFallback().webhookUrl
    ).trim();

    if (fallbackWebhook) {
      const targetUrl = new URL(fallbackWebhook);
      targetUrl.searchParams.set('action', 'GET_ALL');
      targetUrl.searchParams.set('_ts', String(Date.now()));

      const directRes = await fetch(targetUrl.toString(), {
        method: 'GET',
        redirect: 'follow'
      });
      const directParsed = await parseJsonSafely<{
        status?: string;
        cases?: Record<string, unknown>[];
        pegawai?: Record<string, unknown>[];
        fetchedAt?: string;
        message?: string;
      }>(directRes);

      if (!directParsed.isHtml && directParsed.data && (directParsed.data.status === 'success' || Array.isArray(directParsed.data.cases) || Array.isArray(directParsed.data.pegawai))) {
        const cases = Array.isArray(directParsed.data.cases)
          ? directParsed.data.cases.map((c, idx) => normalizeClientCaseRecord(c, idx)).filter((c) => c.nomorRegistrasi || c.namaKorban)
          : [];
        const pegawai = Array.isArray(directParsed.data.pegawai)
          ? directParsed.data.pegawai.map((p, idx) => normalizeClientPegawaiRecord(p, idx)).filter((p) => p.nama)
          : [];
        return {
          configured: true,
          source: 'apps_script_direct',
          cases,
          pegawai,
          fetchedAt: directParsed.data.fetchedAt || new Date().toISOString()
        };
      }

      if (directParsed.isHtml) {
        return {
          configured: true,
          needsScriptUpdate: true,
          cases: [],
          pegawai: [],
          message: 'Akses Web App Apps Script mengembalikan halaman HTML. Pastikan "Who has access / Yang memiliki akses" diatur ke "Anyone / Siapa saja" pada menu Deploy.'
        };
      }

      return {
        configured: true,
        needsScriptUpdate: true,
        cases: [],
        pegawai: [],
        message: 'Webhook Apps Script aktif, namun fungsi doGet() belum mengembalikan JSON data. Perbarui Code.gs di menu Integrasi Sheet lalu Deploy versi baru.'
      };
    }

    return {
      configured: false,
      cases: [],
      pegawai: [],
      message: 'Koneksi data Google Spreadsheet belum tersedia. Periksa pengaturan Webhook pada menu Integrasi Sheet atau muat ulang halaman.'
    };
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : '';
    const safeMessage =
      rawMsg && !rawMsg.includes('not valid JSON') && !rawMsg.includes('<!doctype')
        ? rawMsg
        : 'Gagal mengambil data terbaru dari Google Spreadsheet. Silakan coba Muat Ulang.';
    return {
      configured: true,
      cases: [],
      pegawai: [],
      message: safeMessage
    };
  }
}

export async function sendDataToGoogleSheetWebhook(
  payload: Record<string, unknown>,
  config?: GoogleSheetConfig
): Promise<{ success: boolean; message: string; data?: unknown; syncedAt?: string }> {
  try {
    const sanitizedPayload = sanitizeObjectData(payload);

    let res: Response | null = null;
    let parsed: SafeJsonParseResult<{
      success?: boolean;
      message?: string;
      error?: string;
      data?: unknown;
      syncedAt?: string;
    }> = { data: null, isHtml: false, rawText: '' };

    try {
      res = await fetch('/api/sheet-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payload: sanitizedPayload,
          webhookUrl: config?.webhookUrl || undefined
        })
      });
      parsed = await parseJsonSafely<{
        success?: boolean;
        message?: string;
        error?: string;
        data?: unknown;
        syncedAt?: string;
      }>(res);
    } catch {
      res = null;
    }

    // Jika /api/sheet-sync mengembalikan HTML, non-JSON, atau gagal di hosting statis/Cloudflare, kirim langsung ke Apps Script Webhook
    if ((!res || parsed.isHtml || !parsed.data || !res.ok) && config?.webhookUrl) {
      const targetUrl = new URL(config.webhookUrl);
      if (sanitizedPayload.action) targetUrl.searchParams.set('action', String(sanitizedPayload.action));
      if (sanitizedPayload.nomorRegistrasi) targetUrl.searchParams.set('nomorRegistrasi', String(sanitizedPayload.nomorRegistrasi));
      if (sanitizedPayload.id) targetUrl.searchParams.set('id', String(sanitizedPayload.id));

      const directRes = await fetch(targetUrl.toString(), {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(sanitizedPayload)
      });
      const directParsed = await parseJsonSafely<{ status?: string; message?: string }>(directRes);
      if (directParsed.isHtml) {
        return {
          success: false,
          message: 'Google Apps Script mengembalikan halaman HTML. Pastikan Deploy Web App diatur ke "Anyone / Siapa saja".'
        };
      }
      if (!directRes.ok || directParsed.data?.status === 'error') {
        return {
          success: false,
          message: directParsed.data?.message || `Gagal mengirim ke Google Apps Script (HTTP ${directRes.status}).`
        };
      }
      return {
        success: true,
        message: 'Data berhasil dikirim langsung ke Google Spreadsheet.',
        data: directParsed.data,
        syncedAt: new Date().toISOString()
      };
    }

    if (!res || parsed.isHtml || !parsed.data) {
      return {
        success: false,
        message: `Server sinkronisasi menolak permintaan${res ? ` (HTTP ${res.status})` : ''}. Pastikan URL Webhook sudah diisi pada menu Integrasi Sheet.`
      };
    }

    const body = parsed.data || {};
    if (!res.ok || body.success === false) {
      return {
        success: false,
        message: body.message || body.error || `Gagal menyinkronkan ke Google Sheet (HTTP ${res.status}).`
      };
    }

    return {
      success: true,
      message: body.message || 'Data berhasil dikirim ke Google Spreadsheet.',
      data: body.data,
      syncedAt: body.syncedAt
    };
  } catch (err: unknown) {
    console.error('Gagal mengirim ke Webhook Google Sheet:', err);
    return {
      success: false,
      message: err instanceof Error ? err.message : 'Gagal terhubung ke server sinkronisasi.'
    };
  }
}

export function generateRegistrationNumber(
  existingCases: KasusKekerasan[],
  inputDate: Date = new Date()
): string {
  const year = inputDate.getFullYear();
  const month = String(inputDate.getMonth() + 1).padStart(2, '0');
  const yearPrefix = `REG/PPA-NGK/${year}/`;

  let maxSeq = 0;
  let countInYear = 0;

  existingCases.forEach((c) => {
    const reg = (c.nomorRegistrasi || '').trim();
    const isSameYearByReg = reg.startsWith(yearPrefix);
    const isSameYearByDate = c.tanggalLapor?.startsWith(`${year}-`);

    if (isSameYearByReg || isSameYearByDate) {
      countInYear += 1;
      const match = reg.match(/\/(\d+)$/);
      if (match) {
        const parsed = parseInt(match[1], 10);
        if (!Number.isNaN(parsed) && parsed > maxSeq) {
          maxSeq = parsed;
        }
      }
    }
  });

  const nextSeq = Math.max(maxSeq, countInYear) + 1;
  const seq = String(nextSeq).padStart(3, '0');
  return `REG/PPA-NGK/${year}/${month}/${seq}`;
}

// ===================== EXPORTS (PURE CLIENT DOWNLOAD) =====================

export function exportPegawaiToCSV(pegawaiList: PegawaiSIPELKA[]): void {
  const headers = [
    'ID Pegawai',
    'Nama Lengkap',
    'NIP / NRP / SIP / NIK',
    'Kategori Pegawai',
    'Jabatan',
    'Instansi / Unit Kerja',
    'No. Telepon / WhatsApp',
    'Email',
    'Keahlian / Sertifikasi',
    'Status'
  ];

  const rows = pegawaiList.map((p) => [
    `"${p.id}"`,
    `"${p.nama.replace(/"/g, '""')}"`,
    `"${p.nipOrIdentitas}"`,
    `"${p.kategori}"`,
    `"${p.jabatan.replace(/"/g, '""')}"`,
    `"${p.instansi.replace(/"/g, '""')}"`,
    `"${p.telepon}"`,
    `"${p.email || ''}"`,
    `"${(p.keahlian || '').replace(/"/g, '""')}"`,
    `"${p.status}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const dateStr = new Date().toISOString().slice(0, 10);
  link.setAttribute('download', `SIPELKA_Data_Pegawai_Nagekeo_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportCasesToCSV(cases: KasusKekerasan[], isAnonymized: boolean = false): void {
  const headers = [
    'Nomor Registrasi',
    'Tanggal Lapor',
    'Tanggal Kejadian',
    'Kecamatan TKP',
    'Desa/Kelurahan TKP',
    'Tempat Kejadian',
    'Jumlah Korban',
    'Nama Korban',
    'Tempat/Tanggal Lahir Korban',
    'Jenis Kelamin Korban',
    'Usia (Tahun)',
    'Kategori Korban',
    'Disabilitas',
    'Alamat Domisili',
    'Kecamatan Domisili',
    'Bentuk Kekerasan',
    'Jumlah Pelaku',
    'Nama Terlapor/Pelaku',
    'Tempat/Tanggal Lahir Pelaku',
    'Hubungan Pelaku',
    'Tingkat Urgensi',
    'Status Penanganan',
    'Petugas Pendamping PPPA',
    'Petugas Unit PPA Polres',
    'Tenaga Medis Visum',
    'Admin Pencatat SIPELKA',
    'Layanan Rujukan',
    'Ringkasan Kronologi'
  ];

  const rows = cases.map((c) => {
    const victims = c.daftarKorban && c.daftarKorban.length > 0 ? c.daftarKorban : [c];
    const perpetrators = c.daftarPelaku && c.daftarPelaku.length > 0 ? c.daftarPelaku : [c];
    const jumlahKorban = c.jumlahKorban || victims.length;
    const jumlahPelaku = c.jumlahPelaku || perpetrators.length;

    const namaKorban = victims
      .map((v, i) => `${victims.length > 1 ? `${i + 1}. ` : ''}${isAnonymized ? v.namaSamaran : v.namaKorban}`)
      .join(' | ');
    const namaPelaku = perpetrators
      .map((p, i) => `${perpetrators.length > 1 ? `${i + 1}. ` : ''}${isAnonymized ? `Terlapor (${p.hubunganPelaku})` : p.namaPelaku}`)
      .join(' | ');
    const ttlKorban = victims
      .map((v) => [v.tempatLahirKorban, v.tanggalLahirKorban].filter(Boolean).join(', ') || '-')
      .join(' | ');
    const ttlPelaku = perpetrators
      .map((p) => [p.tempatLahirPelaku, p.tanggalLahirPelaku].filter(Boolean).join(', ') || '-')
      .join(' | ');
    const hubunganPelaku = perpetrators.map((p) => p.hubunganPelaku).join(' | ');

    return [
      `"${c.nomorRegistrasi || ''}"`,
      `"${c.tanggalLapor || ''}"`,
      `"${c.tanggalKejadian || ''}"`,
      `"${c.kecamatanTKP || ''}"`,
      `"${c.desaKelurahanTKP || ''}"`,
      `"${c.tempatKejadian || ''}"`,
      jumlahKorban,
      `"${namaKorban.replace(/"/g, '""')}"`,
      `"${ttlKorban.replace(/"/g, '""')}"`,
      `"${victims.map((v) => v.jenisKelaminKorban).join(' | ')}"`,
      `"${victims.map((v) => v.usiaKorban).join(' | ')}"`,
      `"${victims.map((v) => v.kategoriKorban).join(' | ')}"`,
      victims.some((v) => v.disabilitas)
        ? `"Ya (${victims.filter((v) => v.disabilitas).map((v) => v.jenisDisabilitas || 'Ada').join('; ')})"`
        : '"Tidak"',
      `"${victims.map((v) => v.alamatKorban || '').join(' | ').replace(/"/g, '""')}"`,
      `"${victims.map((v) => v.kecamatanKorban || '').join(' | ')}"`,
      `"${c.bentukKekerasan.join('; ')}"`,
      jumlahPelaku,
      `"${namaPelaku.replace(/"/g, '""')}"`,
      `"${ttlPelaku.replace(/"/g, '""')}"`,
      `"${hubunganPelaku.replace(/"/g, '""')}"`,
      `"${c.tingkatUrgensi}"`,
      `"${c.statusPenanganan}"`,
      `"${c.petugasPendamping || ''}"`,
      `"${c.petugasPolres || ''}"`,
      `"${c.tenagaMedis || ''}"`,
      `"${c.adminSipelka || ''}"`,
      `"${c.layananDibutuhkan.join('; ')}"`,
      `"${(c.ringkasanKronologi || '').replace(/"/g, '""')}"`
    ].join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r)].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const dateStr = new Date().toISOString().slice(0, 10);
  link.setAttribute('download', `SIPELKA_Nagekeo_Data_Kasus_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportBackupJSON(cases: KasusKekerasan[], pegawaiList?: PegawaiSIPELKA[]): void {
  const exportData = {
    app: 'SIPELKA Nagekeo',
    version: '2.0',
    dinas: 'Dinas PMDP3A Kabupaten Nagekeo',
    bidang: 'Bidang Pemberdayaan Perempuan dan Perlindungan Anak',
    exportedAt: new Date().toISOString(),
    totalCases: cases.length,
    totalPegawai: pegawaiList?.length || 0,
    cases,
    pegawai: pegawaiList || []
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  const dateStr = new Date().toISOString().slice(0, 10);
  link.setAttribute('download', `BACKUP_SIPELKA_NAGEKEO_${dateStr}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
