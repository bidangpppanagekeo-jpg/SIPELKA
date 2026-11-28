import React from 'react';
import { KasusKekerasan, PegawaiSIPELKA, KategoriKorban } from '../types';
import { DAFTAR_BENTUK_KEKERASAN } from '../data/nagekeoData';
import {
  getMatrixCounts,
  computeOfficialReportSummary,
  resolveSignatories
} from '../services/reportMetricsService';
import { isSafeImageDataUrl } from '../services/securityService';

const LOGO_NAGEKEO = '/assets/aistudio/Logo-Kabupaten-Nagekeo11-removebg-preview_44ae2cef.png';

interface PrintDocumentProps {
  type: 'berita_acara' | 'lembar_kasus' | 'laporan_bulanan';
  kasus?: KasusKekerasan;
  daftarKasus?: KasusKekerasan[];
  periode?: string;
  tahun?: string;
  isAnonymized?: boolean;
  pegawaiList?: PegawaiSIPELKA[];
}

export const PrintDocument: React.FC<PrintDocumentProps> = ({
  type,
  kasus,
  daftarKasus = [],
  periode = 'Tahun Anggaran 2026',
  tahun,
  isAnonymized = false,
  pegawaiList = []
}) => {
  const currentDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  // Penandatangan resmi seluruh berkas cetak: hanya Kepala Dinas dan Kepala Bidang (terhubung ke Data Pegawai)
  const signatories = resolveSignatories(pegawaiList, kasus);

  const activeAdmin =
    (kasus?.adminSipelkaId ? pegawaiList.find((p) => p.id === kasus.adminSipelkaId) : undefined) ||
    pegawaiList.find((p) => p.kategori === 'Admin SIPELKA' && p.status === 'Aktif') ||
    pegawaiList.find((p) => p.kategori === 'Admin SIPELKA');

  const activePendamping =
    (kasus?.petugasPendampingId ? pegawaiList.find((p) => p.id === kasus.petugasPendampingId) : undefined) ||
    (kasus?.petugasPendamping ? pegawaiList.find((p) => p.nama === kasus.petugasPendamping) : undefined);

  const kategoriList: KategoriKorban[] = [
    'Perempuan Dewasa',
    'Anak Perempuan',
    'Anak Laki-Laki',
    'Disabilitas / Rentan'
  ];

  const matrixStats = getMatrixCounts(daftarKasus);
  const officialSummary = computeOfficialReportSummary(daftarKasus);
  const extractedYear = tahun || (periode.match(/\b20\d{2}\b/)?.[0] ?? '2026');

  const renderOfficialSignatories = () => (
    <div className="mt-10 grid grid-cols-2 gap-12 text-xs text-center font-sans break-inside-avoid">
      <div>
        <p>Mengetahui,</p>
        <p className="mb-16 font-semibold">{signatories.kadis.jabatan}</p>
        <p className="font-bold underline">{signatories.kadis.nama}</p>
        <p className="text-[10px] text-slate-700">NIP. {signatories.kadis.nip}</p>
      </div>
      <div>
        <p>Mbay, {currentDate}</p>
        <p className="mb-16 font-semibold">{signatories.kabid.jabatan}</p>
        <p className="font-bold underline">{signatories.kabid.nama}</p>
        <p className="text-[10px] text-slate-700">NIP. {signatories.kabid.nip}</p>
      </div>
    </div>
  );

  return (
    <div className="print-only hidden print:block p-6 bg-white text-black font-serif text-sm">
      {/* Kop Surat Resmi Pemkab Nagekeo */}
      <div className="border-b-4 border-double border-black pb-3 mb-5 text-center relative">
        <div className="flex items-center justify-center gap-4 mb-1">
          <img
            src={LOGO_NAGEKEO}
            alt="Lambang Daerah Kabupaten Nagekeo"
            className="w-20 h-20 object-contain shrink-0"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1 className="text-base font-bold tracking-wider uppercase font-sans">
              PEMERINTAH KABUPATEN NAGEKEO
            </h1>
            <h2 className="text-base font-bold uppercase font-sans">
              DINAS PEMBERDAYAAN MASYARAKAT DAN DESA, PEMBERDAYAAN PEREMPUAN DAN PERLINDUNGAN ANAK (DINAS PMDP3A)
            </h2>
            <h3 className="text-sm font-semibold tracking-wide uppercase font-sans text-slate-800">
              UPTD / BIDANG PEMBERDAYAAN PEREMPUAN DAN PERLINDUNGAN ANAK (PPPA)
            </h3>
            <p className="text-xs italic text-slate-600 mt-1 font-sans">
              Kompleks Perkantoran Civic Center Mbay, Jl. Soekarno-Hatta, Kec. Aesesa, Kab. Nagekeo, Nusa Tenggara Timur
            </p>
            <p className="text-xs text-slate-600 font-sans">
              Email: bidangpppanagekeo@gmail.com | Mbay, Kabupaten Nagekeo, NTT
            </p>
          </div>
        </div>
      </div>

      {/* Dokumen 1: Berita Acara Penerimaan Laporan Kasus */}
      {type === 'berita_acara' && kasus && (
        <div>
          <div className="text-center mb-6">
            <h3 className="text-base font-bold underline uppercase">
              BERITA ACARA PENERIMAAN PENGADUAN &amp; KONSULTASI KASUS
            </h3>
            <p className="text-xs font-mono font-semibold">
              NOMOR REGISTRASI: {kasus.nomorRegistrasi}
            </p>
          </div>

          <p className="mb-4 text-justify leading-relaxed">
            Pada hari ini, tanggal <strong>{kasus.tanggalLapor}</strong>, bertempat di Kantor Dinas PMDP3A Kabupaten Nagekeo, telah diterima laporan pengaduan kasus dugaan tindak kekerasan dengan identitas sebagai berikut:
          </p>

          {/* I. Data Pelapor */}
          <div className="mb-4">
            <h4 className="font-bold underline mb-1">I. DATA PELAPOR</h4>
            <table className="w-full text-xs border-collapse">
              <tbody>
                <tr>
                  <td className="w-48 py-1">Nama Lengkap Pelapor</td>
                  <td className="w-4">:</td>
                  <td>{kasus.namaPelapor}</td>
                </tr>
                <tr>
                  <td className="py-1">Hubungan dengan Korban</td>
                  <td>:</td>
                  <td>{kasus.hubunganPelaporDenganKorban}</td>
                </tr>
                <tr>
                  <td className="py-1">Nomor Kontak / HP</td>
                  <td>:</td>
                  <td>{kasus.kontakPelapor}</td>
                </tr>
              </tbody>
            </table>
            {Array.isArray(kasus.fotoDokumentasiPengaduan) &&
              kasus.fotoDokumentasiPengaduan.some((f) => isSafeImageDataUrl(f.dataUrl)) && (
                <div className="mt-2">
                  <p className="text-[11px] font-semibold mb-1">Foto Dokumentasi Saat Pengaduan:</p>
                  <div className="flex flex-wrap gap-2">
                    {kasus.fotoDokumentasiPengaduan
                      .filter((f) => isSafeImageDataUrl(f.dataUrl))
                      .map((foto) => (
                        <img
                          key={foto.id}
                          src={foto.dataUrl}
                          alt={foto.namaFile}
                          className="w-14 h-14 object-cover border border-slate-400"
                        />
                      ))}
                  </div>
                </div>
              )}
          </div>

          {/* II. Data Korban */}
          {(() => {
            const korbanList =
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
                      disabilitas: kasus.disabilitas,
                      jenisDisabilitas: kasus.jenisDisabilitas
                    }
                  ];
            const totalKorban = kasus.jumlahKorban || korbanList.length;

            return (
              <div className="mb-4">
                <h4 className="font-bold underline mb-1">
                  II. DATA KORBAN ({totalKorban} Orang)
                </h4>
                <div className="space-y-3">
                  {korbanList.map((kItem, idx) => (
                    <div key={`print-korban-${idx}`}>
                      {korbanList.length > 1 && (
                        <p className="text-xs font-bold mb-0.5">Korban ke-{idx + 1}:</p>
                      )}
                      <table className="w-full text-xs border-collapse">
                        <tbody>
                          <tr>
                            <td className="w-48 py-1">Nama Korban</td>
                            <td className="w-4">:</td>
                            <td>
                              {isAnonymized
                                ? `${kItem.namaSamaran} (Privasi Terjaga)`
                                : kItem.namaKorban}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-1">NIK</td>
                            <td>:</td>
                            <td>
                              {isAnonymized ? '5316************' : kItem.nikKorban || '-'}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-1">Tempat / Tanggal Lahir</td>
                            <td>:</td>
                            <td>
                              {[kItem.tempatLahirKorban, kItem.tanggalLahirKorban]
                                .filter(Boolean)
                                .join(', ') || '-'}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-1">Jenis Kelamin / Usia</td>
                            <td>:</td>
                            <td>
                              {kItem.jenisKelaminKorban} / {kItem.usiaKorban} Tahun ({kItem.kategoriKorban})
                            </td>
                          </tr>
                          <tr>
                            <td className="py-1">Pendidikan / Pekerjaan</td>
                            <td>:</td>
                            <td>
                              {kItem.pendidikanKorban || '-'} / {kItem.pekerjaanKorban || '-'}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-1">Alamat Domisili</td>
                            <td>:</td>
                            <td>
                              {kItem.alamatKorban}, Kec. {kItem.kecamatanKorban}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-1">Penyandang Disabilitas</td>
                            <td>:</td>
                            <td>
                              {kItem.disabilitas ? `Ya (${kItem.jenisDisabilitas || 'Ada'})` : 'Tidak Ada'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* III. Data Terduga Pelaku & Peristiwa */}
          {(() => {
            const pelakuList =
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
            const totalPelaku = kasus.jumlahPelaku || pelakuList.length;

            return (
              <div className="mb-4">
                <h4 className="font-bold underline mb-1">
                  III. PERISTIWA &amp; TERDUGA PELAKU ({totalPelaku} Orang)
                </h4>
                <div className="space-y-3 mb-2">
                  {pelakuList.map((pItem, idx) => (
                    <div key={`print-pelaku-${idx}`}>
                      {pelakuList.length > 1 && (
                        <p className="text-xs font-bold mb-0.5">Terduga Pelaku ke-{idx + 1}:</p>
                      )}
                      <table className="w-full text-xs border-collapse">
                        <tbody>
                          <tr>
                            <td className="w-48 py-1">Nama Terduga Pelaku</td>
                            <td className="w-4">:</td>
                            <td>
                              {isAnonymized
                                ? `Terlapor (${pItem.hubunganPelaku})`
                                : pItem.namaPelaku}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-1">Jenis Kelamin / Usia</td>
                            <td>:</td>
                            <td>
                              {pItem.jenisKelaminPelaku || '-'}
                              {pItem.usiaPelaku ? ` / ${pItem.usiaPelaku} Tahun` : ''}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-1">Tempat / Tanggal Lahir</td>
                            <td>:</td>
                            <td>
                              {[pItem.tempatLahirPelaku, pItem.tanggalLahirPelaku]
                                .filter(Boolean)
                                .join(', ') || '-'}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-1">Hubungan dengan Korban</td>
                            <td>:</td>
                            <td>{pItem.hubunganPelaku}</td>
                          </tr>
                          {(pItem.pekerjaanPelaku || pItem.domisiliPelaku) && (
                            <tr>
                              <td className="py-1">Pekerjaan / Domisili</td>
                              <td>:</td>
                              <td>
                                {[pItem.pekerjaanPelaku, pItem.domisiliPelaku]
                                  .filter(Boolean)
                                  .join(' - ')}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>

                <table className="w-full text-xs border-collapse">
                  <tbody>
                    <tr>
                      <td className="w-48 py-1">Waktu Kejadian</td>
                      <td className="w-4">:</td>
                      <td>{kasus.tanggalKejadian}</td>
                    </tr>
                    <tr>
                      <td className="py-1">Tempat Kejadian (TKP)</td>
                      <td>:</td>
                      <td>
                        {kasus.tempatKejadian} - Desa/Kel. {kasus.desaKelurahanTKP}, Kec. {kasus.kecamatanTKP}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-1">Bentuk Kekerasan</td>
                      <td>:</td>
                      <td>{kasus.bentukKekerasan.join(', ')}</td>
                    </tr>
                    <tr>
                      <td className="py-1">Tingkat Urgensi</td>
                      <td>:</td>
                      <td>{kasus.tingkatUrgensi}</td>
                    </tr>
                    <tr>
                      <td className="py-1">Status Penanganan Terkini</td>
                      <td>:</td>
                      <td className="font-semibold">{kasus.statusPenanganan}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            );
          })()}

          {/* IV. Tim Penanganan Terpadu (Synced Staff) */}
          <div className="mb-4">
            <h4 className="font-bold underline mb-1">IV. TIM PENANGANAN TERPADU KASUS</h4>
            <table className="w-full text-xs border-collapse">
              <tbody>
                <tr>
                  <td className="w-48 py-1">Admin SIPELKA (Pencatat)</td>
                  <td className="w-4">:</td>
                  <td>{kasus.adminSipelka || activeAdmin?.nama || 'Yohanes Sina, S.Sos'}</td>
                </tr>
                <tr>
                  <td className="py-1">Tenaga Pendamping Utama PPPA</td>
                  <td>:</td>
                  <td>{kasus.petugasPendamping || activePendamping?.nama || 'Katarina Ose Wea, S.Tr.Sos'}</td>
                </tr>
                {kasus.petugasPolres && (
                  <tr>
                    <td className="py-1">Penyidik Unit PPA Polres</td>
                    <td>:</td>
                    <td>{kasus.petugasPolres}</td>
                  </tr>
                )}
                {kasus.tenagaMedis && (
                  <tr>
                    <td className="py-1">Tenaga Medis Visum (VeR)</td>
                    <td>:</td>
                    <td>{kasus.tenagaMedis}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* V. Ringkasan Kronologi */}
          <div className="mb-4">
            <h4 className="font-bold underline mb-1">V. RINGKASAN KRONOLOGI</h4>
            <p className="text-xs text-justify leading-relaxed p-2 bg-slate-50 border border-slate-300">
              {kasus.ringkasanKronologi}
            </p>
          </div>

          {/* VI. Riwayat Penanganan Kasus */}
          <div className="mb-6">
            <h4 className="font-bold underline mb-2">VI. RIWAYAT PENANGANAN &amp; TINDAKAN KASUS</h4>
            <table className="w-full text-xs border border-black border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-black p-1.5 text-center w-8">No</th>
                  <th className="border border-black p-1.5 text-left w-24">Tanggal</th>
                  <th className="border border-black p-1.5 text-left">Tahapan / Status</th>
                  <th className="border border-black p-1.5 text-left">Tindakan Pendampingan</th>
                  <th className="border border-black p-1.5 text-left">Petugas &amp; Instansi</th>
                  <th className="border border-black p-1.5 text-left">Hasil &amp; Catatan</th>
                </tr>
              </thead>
              <tbody>
                {kasus.riwayatPenanganan && kasus.riwayatPenanganan.length > 0 ? (
                  [...kasus.riwayatPenanganan]
                    .sort((a, b) => (a.tanggal || '').localeCompare(b.tanggal || ''))
                    .map((note, idx) => (
                      <tr key={note.id || idx}>
                        <td className="border border-black p-1.5 text-center align-top">{idx + 1}</td>
                        <td className="border border-black p-1.5 font-mono align-top whitespace-nowrap">
                          {note.tanggal || '-'}
                        </td>
                        <td className="border border-black p-1.5 align-top font-semibold">
                          {note.statusLayanan || kasus.statusPenanganan}
                        </td>
                        <td className="border border-black p-1.5 align-top">{note.tindakan || '-'}</td>
                        <td className="border border-black p-1.5 align-top">
                          <div>{note.petugas || '-'}</div>
                          {note.instansi && (
                            <div className="text-[10px] text-slate-600">{note.instansi}</div>
                          )}
                        </td>
                        <td className="border border-black p-1.5 align-top">
                          <p>{note.hasilDanCatatan || '-'}</p>
                          {Array.isArray(note.fotoDokumentasi) &&
                            note.fotoDokumentasi.some((f) => isSafeImageDataUrl(f.dataUrl)) && (
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {note.fotoDokumentasi
                                  .filter((f) => isSafeImageDataUrl(f.dataUrl))
                                  .map((foto) => (
                                    <img
                                      key={foto.id}
                                      src={foto.dataUrl}
                                      alt={foto.namaFile}
                                      className="w-12 h-12 object-cover border border-slate-400"
                                    />
                                  ))}
                              </div>
                            )}
                        </td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td className="border border-black p-1.5 text-center align-top">1</td>
                    <td className="border border-black p-1.5 font-mono align-top whitespace-nowrap">
                      {kasus.tanggalLapor}
                    </td>
                    <td className="border border-black p-1.5 align-top font-semibold">
                      {kasus.statusPenanganan}
                    </td>
                    <td className="border border-black p-1.5 align-top">
                      Penerimaan pengaduan dan registrasi berkas kasus
                    </td>
                    <td className="border border-black p-1.5 align-top">
                      {kasus.petugasPendamping || activePendamping?.nama || '-'}
                    </td>
                    <td className="border border-black p-1.5 align-top">
                      Berkas kasus tercatat dalam register SIPELKA.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Penandatangan Berita Acara: Hanya Kepala Dinas dan Kepala Bidang */}
          {renderOfficialSignatories()}
        </div>
      )}

      {/* Dokumen 2: Cetak Berkas Dinas (3 Tabel Resmi Sesuai Format Dinas PMDP3A) */}
      {type === 'laporan_bulanan' && (
        <div className="font-sans space-y-6">
          <div className="text-center mb-4">
            <h3 className="text-sm font-bold underline uppercase">
              LAPORAN REKAPITULASI DATA KASUS KEKERASAN PEREMPUAN DAN ANAK
            </h3>
            <p className="text-xs font-semibold">
              KABUPATEN NAGEKEO - PERIODE: {periode.toUpperCase()}
            </p>
          </div>

          {/* Tabel 1: Matriks Rekapitulasi Kasus Berdasarkan Bentuk Kekerasan & Kategori Korban */}
          <div className="break-inside-avoid">
            <div className="mb-2">
              <h4 className="text-xs font-bold text-slate-900">
                1. Matriks Rekapitulasi Kasus Berdasarkan Bentuk Kekerasan &amp; Kategori Korban
              </h4>
              <p className="text-[10px] text-slate-600">
                Format baku Sistem Informasi Pelayanan Kasus (SIPELKA) Dinas PMDP3A Kabupaten Nagekeo
              </p>
            </div>
            <table className="w-full text-[11px] border border-black border-collapse">
              <thead>
                <tr className="bg-sky-100 font-bold">
                  <th className="border border-black p-1.5 text-left">Bentuk Kekerasan</th>
                  {kategoriList.map((kat) => (
                    <th key={kat} className="border border-black p-1.5 text-center">
                      {kat}
                    </th>
                  ))}
                  <th className="border border-black p-1.5 text-center bg-sky-200">Total</th>
                </tr>
              </thead>
              <tbody>
                {DAFTAR_BENTUK_KEKERASAN.map((bentuk) => (
                  <tr key={bentuk}>
                    <td className="border border-black p-1.5 font-semibold">{bentuk}</td>
                    {kategoriList.map((kat) => (
                      <td key={kat} className="border border-black p-1.5 text-center font-mono">
                        {matrixStats.getMatrixCount(bentuk, kat)}
                      </td>
                    ))}
                    <td className="border border-black p-1.5 text-center font-mono font-bold bg-slate-50">
                      {matrixStats.getBentukTotal(bentuk)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-sky-100 font-bold">
                  <td className="border border-black p-1.5 uppercase">TOTAL KORBAN TERLAYANI</td>
                  {kategoriList.map((kat) => (
                    <td key={kat} className="border border-black p-1.5 text-center font-mono">
                      {matrixStats.getKategoriTotal(kat)}
                    </td>
                  ))}
                  <td className="border border-black p-1.5 text-center font-mono bg-amber-300 font-extrabold">
                    {matrixStats.totalKorbanTerlayani}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Tabel 2: Data Kasus Kekerasan Terhadap Perempuan dan Anak Berdasarkan Jumlah Korban dan Jumlah Pelaku */}
          <div className="break-inside-avoid">
            <div className="text-center mb-2">
              <h4 className="text-xs font-bold uppercase">
                DATA KASUS KEKERASAN TERHADAP PEREMPUAN DAN ANAK
              </h4>
              <p className="text-xs font-bold uppercase">
                BERDASARKAN JUMLAH KORBAN DAN JUMLAH PELAKU
              </p>
              <p className="text-xs font-bold uppercase">TAHUN {extractedYear}</p>
            </div>
            <table className="w-full text-[11px] border border-black border-collapse">
              <thead>
                <tr className="font-bold">
                  <th rowSpan={3} className="border border-black p-1.5 text-left">
                    KECAMATAN
                  </th>
                  <th rowSpan={3} className="border border-black p-1.5 text-center">
                    Jumlah kasus
                  </th>
                  <th colSpan={4} className="border border-black p-1 text-center bg-cyan-600 text-white">
                    Jumlah Korban
                  </th>
                  <th rowSpan={3} className="border border-black p-1.5 text-center">
                    Jumlah
                  </th>
                  <th colSpan={4} className="border border-black p-1 text-center bg-cyan-600 text-white">
                    Jumlah Pelaku
                  </th>
                  <th rowSpan={3} className="border border-black p-1.5 text-center">
                    Jumlah
                  </th>
                </tr>
                <tr className="font-semibold">
                  <th colSpan={2} className="border border-black p-1 text-center">Dewasa</th>
                  <th colSpan={2} className="border border-black p-1 text-center">Anak</th>
                  <th colSpan={2} className="border border-black p-1 text-center">Dewasa</th>
                  <th colSpan={2} className="border border-black p-1 text-center">Anak</th>
                </tr>
                <tr className="font-semibold">
                  <th className="border border-black p-1 text-center">P</th>
                  <th className="border border-black p-1 text-center">L</th>
                  <th className="border border-black p-1 text-center">P</th>
                  <th className="border border-black p-1 text-center">L</th>
                  <th className="border border-black p-1 text-center">P</th>
                  <th className="border border-black p-1 text-center">L</th>
                  <th className="border border-black p-1 text-center">P</th>
                  <th className="border border-black p-1 text-center">L</th>
                </tr>
              </thead>
              <tbody>
                {officialSummary.korbanPelakuRows.map((row) => (
                  <tr key={row.kecamatan}>
                    <td className="border border-black p-1 font-medium">{row.kecamatan}</td>
                    <td className="border border-black p-1 text-center font-mono font-bold">{row.jumlahKasus}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.korban.dewasaP}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.korban.dewasaL}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.korban.anakP}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.korban.anakL}</td>
                    <td className="border border-black p-1 text-center font-mono font-bold">{row.korban.total}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.pelaku.dewasaP}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.pelaku.dewasaL}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.pelaku.anakP}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.pelaku.anakL}</td>
                    <td className="border border-black p-1 text-center font-mono font-bold">{row.pelaku.total}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-bold bg-slate-100">
                  <td className="border border-black p-1">Jumlah</td>
                  <td className="border border-black p-1 text-center font-mono">
                    {officialSummary.korbanPelakuTotals.jumlahKasus}
                  </td>
                  <td className="border border-black p-1 text-center font-mono">
                    {officialSummary.korbanPelakuTotals.korban.dewasaP}
                  </td>
                  <td className="border border-black p-1 text-center font-mono">
                    {officialSummary.korbanPelakuTotals.korban.dewasaL}
                  </td>
                  <td className="border border-black p-1 text-center font-mono">
                    {officialSummary.korbanPelakuTotals.korban.anakP}
                  </td>
                  <td className="border border-black p-1 text-center font-mono">
                    {officialSummary.korbanPelakuTotals.korban.anakL}
                  </td>
                  <td className="border border-black p-1 text-center font-mono">
                    {officialSummary.korbanPelakuTotals.korban.total}
                  </td>
                  <td className="border border-black p-1 text-center font-mono">
                    {officialSummary.korbanPelakuTotals.pelaku.dewasaP}
                  </td>
                  <td className="border border-black p-1 text-center font-mono">
                    {officialSummary.korbanPelakuTotals.pelaku.dewasaL}
                  </td>
                  <td className="border border-black p-1 text-center font-mono">
                    {officialSummary.korbanPelakuTotals.pelaku.anakP}
                  </td>
                  <td className="border border-black p-1 text-center font-mono">
                    {officialSummary.korbanPelakuTotals.pelaku.anakL}
                  </td>
                  <td className="border border-black p-1 text-center font-mono">
                    {officialSummary.korbanPelakuTotals.pelaku.total}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Tabel 3: Data Kasus Kekerasan (Jenis Kasus per Kecamatan) + 3 Sub-Tabel */}
          <div className="break-inside-avoid">
            <div className="text-center mb-2">
              <h4 className="text-xs font-bold uppercase">
                DATA KASUS KEKERASAN TERHADAP PEREMPUAN DAN ANAK
              </h4>
              <p className="text-xs font-bold uppercase">TAHUN {extractedYear}</p>
            </div>

            <table className="w-full text-[9px] border border-black border-collapse mb-4">
              <thead>
                <tr className="font-bold">
                  <th rowSpan={3} className="border border-black p-1 text-center">NO</th>
                  <th rowSpan={3} className="border border-black p-1 text-left">KECAMATAN</th>
                  <th colSpan={15} className="border border-black p-1 text-center">JENIS KASUS KEKERASAN</th>
                  <th colSpan={3} className="border border-black p-1 text-center">JUMLAH KASUS</th>
                  <th rowSpan={3} className="border border-black p-1 text-center">TOTAL</th>
                  <th rowSpan={3} className="border border-black p-1 text-center">KET</th>
                </tr>
                <tr className="font-bold bg-cyan-600 text-white">
                  <th colSpan={3} className="border border-black p-1 text-center">FISIK</th>
                  <th colSpan={3} className="border border-black p-1 text-center">PSIKIS</th>
                  <th colSpan={3} className="border border-black p-1 text-center">SEKSUAL</th>
                  <th colSpan={3} className="border border-black p-1 text-center">PENELANTARAN</th>
                  <th colSpan={3} className="border border-black p-1 text-center">TPPO</th>
                  <th rowSpan={2} className="border border-black p-1 text-center bg-white text-black">Perempuan</th>
                  <th colSpan={2} className="border border-black p-1 text-center bg-white text-black">Anak</th>
                </tr>
                <tr className="font-semibold">
                  <th className="border border-black p-0.5 text-center">Perempuan</th>
                  <th className="border border-black p-0.5 text-center">L</th>
                  <th className="border border-black p-0.5 text-center">P</th>
                  <th className="border border-black p-0.5 text-center">Perempuan dewasa</th>
                  <th className="border border-black p-0.5 text-center">L</th>
                  <th className="border border-black p-0.5 text-center">P</th>
                  <th className="border border-black p-0.5 text-center">Perempuan</th>
                  <th className="border border-black p-0.5 text-center">L</th>
                  <th className="border border-black p-0.5 text-center">P</th>
                  <th className="border border-black p-0.5 text-center">Perempuan</th>
                  <th className="border border-black p-0.5 text-center">L</th>
                  <th className="border border-black p-0.5 text-center">P</th>
                  <th className="border border-black p-0.5 text-center">Perempuan</th>
                  <th className="border border-black p-0.5 text-center">L</th>
                  <th className="border border-black p-0.5 text-center">P</th>
                  <th className="border border-black p-0.5 text-center">L</th>
                  <th className="border border-black p-0.5 text-center">P</th>
                </tr>
              </thead>
              <tbody>
                {officialSummary.jenisKasusRows.map((row) => (
                  <tr key={row.kecamatan}>
                    <td className="border border-black p-1 text-center font-mono">{row.no}</td>
                    <td className="border border-black p-1 font-medium whitespace-nowrap">{row.kecamatan}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.fisik.perempuanDewasa || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.fisik.anakL || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.fisik.anakP || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.psikis.perempuanDewasa || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.psikis.anakL || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.psikis.anakP || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.seksual.perempuanDewasa || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.seksual.anakL || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.seksual.anakP || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.penelantaran.perempuanDewasa || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.penelantaran.anakL || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.penelantaran.anakP || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.tppo.perempuanDewasa || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.tppo.anakL || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.tppo.anakP || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.jumlahKasus.perempuanDewasa || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.jumlahKasus.anakL || 0}</td>
                    <td className="border border-black p-1 text-center font-mono">{row.jumlahKasus.anakP || 0}</td>
                    <td className="border border-black p-1 text-center font-mono font-bold">{row.total}</td>
                    <td className="border border-black p-1 text-left">{row.keterangan || ''}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-orange-400 font-bold">
                  <td colSpan={2} className="border border-black p-1 text-center tracking-widest">
                    J U M L A H
                  </td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.fisik.perempuanDewasa}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.fisik.anakL}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.fisik.anakP}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.psikis.perempuanDewasa}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.psikis.anakL}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.psikis.anakP}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.seksual.perempuanDewasa}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.seksual.anakL}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.seksual.anakP}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.penelantaran.perempuanDewasa}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.penelantaran.anakL}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.penelantaran.anakP}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.tppo.perempuanDewasa}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.tppo.anakL}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.tppo.anakP}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.jumlahKasus.perempuanDewasa}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.jumlahKasus.anakL}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.jumlahKasus.anakP}</td>
                  <td className="border border-black p-1 text-center font-mono">{officialSummary.jenisKasusTotals.total}</td>
                  <td className="border border-black p-1 text-center"></td>
                </tr>
              </tfoot>
            </table>

            {/* 3 Sub-tabel Ringkasan */}
            <div className="grid grid-cols-3 gap-5 text-[10px]">
              {/* Tempat Kejadian */}
              <div>
                <p className="font-semibold mb-1">Tempat Kejadian ;</p>
                <table className="w-full border border-black border-collapse">
                  <thead>
                    <tr className="font-bold">
                      <th className="border border-black p-1 text-center w-8">No</th>
                      <th className="border border-black p-1 text-left">Tempat Kejadian</th>
                      <th className="border border-black p-1 text-center w-14">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {officialSummary.tempatKejadianRows.map((item) => (
                      <tr key={item.label}>
                        <td className="border border-black p-1 text-center font-mono">{item.no}</td>
                        <td className="border border-black p-1">{item.label}</td>
                        <td className="border border-black p-1 text-center font-mono">{item.jumlah}</td>
                      </tr>
                    ))}
                    <tr className="font-bold italic">
                      <td colSpan={2} className="border border-black p-1 text-center">
                        Jumlah
                      </td>
                      <td className="border border-black p-1 text-center font-mono not-italic">
                        {officialSummary.tempatKejadianTotal}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Hubungan dengan korban */}
              <div>
                <p className="font-semibold mb-1">Hubungan dengan korban:</p>
                <table className="w-full border border-black border-collapse">
                  <thead>
                    <tr className="font-bold">
                      <th className="border border-black p-1 text-center w-8">No</th>
                      <th className="border border-black p-1 text-left">Hubungan</th>
                      <th className="border border-black p-1 text-center w-14">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {officialSummary.hubunganKorbanRows.map((item) => (
                      <tr key={item.label}>
                        <td className="border border-black p-1 text-center font-mono">{item.no}</td>
                        <td className="border border-black p-1">{item.label}</td>
                        <td className="border border-black p-1 text-center font-mono">{item.jumlah}</td>
                      </tr>
                    ))}
                    <tr className="font-bold italic">
                      <td colSpan={2} className="border border-black p-1 text-center">
                        Jumlah
                      </td>
                      <td className="border border-black p-1 text-center font-mono not-italic">
                        {officialSummary.hubunganKorbanTotal}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Penyelesaian */}
              <div>
                <p className="font-semibold mb-1">Penyelesaian:</p>
                <table className="w-full border border-black border-collapse">
                  <thead>
                    <tr className="font-bold">
                      <th className="border border-black p-1 text-center w-8">No</th>
                      <th className="border border-black p-1 text-left">Status</th>
                      <th className="border border-black p-1 text-center w-14">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {officialSummary.penyelesaianRows.map((item) => (
                      <tr key={item.label}>
                        <td className="border border-black p-1 text-center font-mono">{item.no}</td>
                        <td className="border border-black p-1">{item.label}</td>
                        <td className="border border-black p-1 text-center font-mono">{item.jumlah}</td>
                      </tr>
                    ))}
                    <tr className="font-bold italic">
                      <td colSpan={2} className="border border-black p-1 text-center">
                        Jumlah
                      </td>
                      <td className="border border-black p-1 text-center font-mono not-italic">
                        {officialSummary.penyelesaianTotal}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Penandatangan Berkas Dinas: Hanya Kepala Dinas dan Kepala Bidang */}
          {renderOfficialSignatories()}
        </div>
      )}
    </div>
  );
};
