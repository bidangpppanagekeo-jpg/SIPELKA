import React from 'react';
import { KasusKekerasan, PegawaiSIPELKA } from '../types';

const LOGO_NAGEKEO = '/assets/aistudio/Logo-Kabupaten-Nagekeo11-removebg-preview_44ae2cef.png';

interface PrintDocumentProps {
  type: 'berita_acara' | 'lembar_kasus' | 'laporan_bulanan';
  kasus?: KasusKekerasan;
  daftarKasus?: KasusKekerasan[];
  periode?: string;
  isAnonymized?: boolean;
  pegawaiList?: PegawaiSIPELKA[];
}

export const PrintDocument: React.FC<PrintDocumentProps> = ({
  type,
  kasus,
  daftarKasus = [],
  periode = 'Tahun 2026',
  isAnonymized = false,
  pegawaiList = []
}) => {
  const currentDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  // Find synced officers
  const activeKabid =
    (kasus?.kepalaBidangId ? pegawaiList.find((p) => p.id === kasus.kepalaBidangId) : undefined) ||
    pegawaiList.find((p) => p.kategori === 'Kepala Bidang' && p.status === 'Aktif') ||
    pegawaiList.find((p) => p.kategori === 'Kepala Bidang');

  const activeAdmin =
    (kasus?.adminSipelkaId ? pegawaiList.find((p) => p.id === kasus.adminSipelkaId) : undefined) ||
    pegawaiList.find((p) => p.kategori === 'Admin SIPELKA' && p.status === 'Aktif') ||
    pegawaiList.find((p) => p.kategori === 'Admin SIPELKA');

  const activePendamping =
    (kasus?.petugasPendampingId ? pegawaiList.find((p) => p.id === kasus.petugasPendampingId) : undefined) ||
    (kasus?.petugasPendamping ? pegawaiList.find((p) => p.nama === kasus.petugasPendamping) : undefined);

  return (
    <div className="print-only hidden print:block p-8 bg-white text-black font-serif text-sm">
      {/* Kop Surat Resmi Pemkab Nagekeo */}
      <div className="border-b-4 border-double border-black pb-3 mb-6 text-center relative">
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
              BERITA ACARA PENERIMAAN PENGADUAN & KONSULTASI KASUS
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
                  III. PERISTIWA & TERDUGA PELAKU ({totalPelaku} Orang)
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
                          {note.hasilDanCatatan || '-'}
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

          {/* Penandatangan Berita Acara */}
          <div className="mt-8 flex justify-between text-xs text-center font-sans">
            <div>
              <p className="mb-14">Pelapor / Korban,</p>
              <p className="font-bold underline">({isAnonymized ? kasus.namaSamaran : kasus.namaPelapor})</p>
            </div>
            <div>
              <p>Mbay, {currentDate}</p>
              <p className="mb-14">{activePendamping?.jabatan || 'Petugas Penerima Laporan Bidang PPPA'},</p>
              <p className="font-bold underline">
                ({activePendamping?.nama || kasus.petugasPendamping || 'Katarina Ose Wea, S.Tr.Sos'})
              </p>
              <p className="text-[10px] text-slate-600">
                NIP. {activePendamping?.nipOrIdentitas || '19920822 201701 2 003'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Dokumen 2: Laporan Rekapitulasi Kasus */}
      {type === 'laporan_bulanan' && (
        <div>
          <div className="text-center mb-6">
            <h3 className="text-base font-bold underline uppercase">
              REKAPITULASI DATA KASUS KEKERASAN PEREMPUAN DAN ANAK
            </h3>
            <p className="text-xs font-semibold">
              KABUPATEN NAGEKEO - PERIODE: {periode}
            </p>
          </div>

          <table className="w-full text-xs border border-black border-collapse mb-6">
            <thead>
              <tr className="bg-slate-200">
                <th className="border border-black p-1 text-center w-8">No</th>
                <th className="border border-black p-1 text-left">No. Registrasi</th>
                <th className="border border-black p-1 text-left">Tgl Lapor</th>
                <th className="border border-black p-1 text-left">Nama Korban</th>
                <th className="border border-black p-1 text-center">Usia</th>
                <th className="border border-black p-1 text-left">Kecamatan</th>
                <th className="border border-black p-1 text-left">Bentuk Kekerasan</th>
                <th className="border border-black p-1 text-left">Hub. Pelaku</th>
                <th className="border border-black p-1 text-left">Pendamping PPPA</th>
                <th className="border border-black p-1 text-left">Status Layanan</th>
              </tr>
            </thead>
            <tbody>
              {daftarKasus.map((item, idx) => {
                const victimCount = item.jumlahKorban || item.daftarKorban?.length || 1;
                const perpCount = item.jumlahPelaku || item.daftarPelaku?.length || 1;
                return (
                  <tr key={item.id}>
                    <td className="border border-black p-1 text-center">{idx + 1}</td>
                    <td className="border border-black p-1 font-mono">{item.nomorRegistrasi}</td>
                    <td className="border border-black p-1">{item.tanggalLapor}</td>
                    <td className="border border-black p-1 font-medium">
                      {isAnonymized ? item.namaSamaran : item.namaKorban}
                      {victimCount > 1 && (
                        <span className="block text-[10px] text-slate-600">
                          (+{victimCount - 1} korban lainnya)
                        </span>
                      )}
                    </td>
                    <td className="border border-black p-1 text-center">{item.usiaKorban} Th</td>
                    <td className="border border-black p-1">{item.kecamatanTKP}</td>
                    <td className="border border-black p-1">{item.bentukKekerasan.join(', ')}</td>
                    <td className="border border-black p-1">
                      {item.hubunganPelaku}
                      {perpCount > 1 && (
                        <span className="block text-[10px] text-slate-600">
                          (+{perpCount - 1} pelaku lainnya)
                        </span>
                      )}
                    </td>
                    <td className="border border-black p-1">{item.petugasPendamping || '-'}</td>
                    <td className="border border-black p-1">{item.statusPenanganan}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="mt-8 flex justify-between text-xs text-center font-sans">
            <div>
              <p>Mengetahui,</p>
              <p className="mb-14">{activeKabid?.jabatan || 'Kepala Bidang Pemberdayaan Perempuan dan Perlindungan Anak'}</p>
              <p className="font-bold underline">
                {activeKabid?.nama || 'Dra. Bernadetha M. Soa, M.Si'}
              </p>
              <p className="text-[10px] text-slate-600">
                NIP. {activeKabid?.nipOrIdentitas || '19740512 200212 2 004'}
              </p>
            </div>
            <div>
              <p>Mbay, {currentDate}</p>
              <p className="mb-14">{activeAdmin?.jabatan || 'Pengelola Data SIPELKA Nagekeo'},</p>
              <p className="font-bold underline">
                {activeAdmin?.nama || 'Yohanes Sina, S.Sos'}
              </p>
              <p className="text-[10px] text-slate-600">
                NIP. {activeAdmin?.nipOrIdentitas || '19880914 201101 1 008'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
