import React, { useState, useMemo } from 'react';
import { KasusKekerasan, KategoriKorban, PegawaiSIPELKA } from '../types';
import {
  DAFTAR_KECAMATAN,
  DAFTAR_BENTUK_KEKERASAN,
  getKecamatanStyle,
  getBentukKekerasanStyle
} from '../data/nagekeoData';
import { exportCasesToCSV } from '../services/storageService';
import {
  getMatrixCounts,
  computeOfficialReportSummary,
  resolveSignatories
} from '../services/reportMetricsService';
import { Printer, FileSpreadsheet, Shield, Calendar, MapPin, BarChart3, Award, Table2 } from 'lucide-react';

interface OfficialReportViewProps {
  cases: KasusKekerasan[];
  isAnonymized: boolean;
  pegawaiList?: PegawaiSIPELKA[];
  onPrintOfficialReport: (periode: string, filteredCases: KasusKekerasan[], tahun: string) => void;
}

export const OfficialReportView: React.FC<OfficialReportViewProps> = ({
  cases,
  isAnonymized,
  pegawaiList = [],
  onPrintOfficialReport
}) => {
  const [selectedTahun, setSelectedTahun] = useState('2026');
  const [selectedBulan, setSelectedBulan] = useState('Semua');

  const signatories = useMemo(() => resolveSignatories(pegawaiList), [pegawaiList]);

  // Filter cases for the report period
  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      if (selectedTahun && !c.tanggalLapor.startsWith(selectedTahun)) {
        return false;
      }
      if (selectedBulan !== 'Semua') {
        const monthPrefix = `${selectedTahun}-${selectedBulan}`;
        if (!c.tanggalLapor.startsWith(monthPrefix)) {
          return false;
        }
      }
      return true;
    });
  }, [cases, selectedTahun, selectedBulan]);

  const namaBulanMap: Record<string, string> = {
    '01': 'Januari',
    '02': 'Februari',
    '03': 'Maret',
    '04': 'April',
    '05': 'Mei',
    '06': 'Juni',
    '07': 'Juli',
    '08': 'Agustus',
    '09': 'September',
    '10': 'Oktober',
    '11': 'November',
    '12': 'Desember'
  };

  const periodeLabel =
    selectedBulan === 'Semua'
      ? `Tahun Anggaran ${selectedTahun}`
      : `Bulan ${namaBulanMap[selectedBulan]} ${selectedTahun}`;

  const kategoriList: KategoriKorban[] = [
    'Perempuan Dewasa',
    'Anak Perempuan',
    'Anak Laki-Laki',
    'Disabilitas / Rentan'
  ];

  const matrixStats = useMemo(() => getMatrixCounts(filteredCases), [filteredCases]);
  const officialSummary = useMemo(() => computeOfficialReportSummary(filteredCases), [filteredCases]);

  return (
    <div className="space-y-6">
      {/* 1. Colorful Official Header Banner (Biru Muda) */}
      <div className="bg-gradient-to-r from-sky-200 via-sky-100 to-blue-200 text-sky-950 p-6 sm:p-7 rounded-3xl border border-sky-300 shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-gradient-to-l from-white/50 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 via-cyan-400 to-amber-400" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-sky-800 uppercase tracking-wider">
              <span>Pelaporan Terpadu SIPELKA</span>
              <span>·</span>
              <span className="text-blue-950">Dinas PMDP3A Kabupaten Nagekeo</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-sky-950 tracking-tight">
              Rekapitulasi & Pelaporan Resmi Data Kasus PPPA
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 font-medium max-w-2xl leading-relaxed">
              Format instrumen baku Sistem Informasi Pelayanan Kasus (SIPELKA) Dinas PMDP3A Kabupaten Nagekeo.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <button
              onClick={() => onPrintOfficialReport(periodeLabel, filteredCases, selectedTahun)}
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-extrabold text-slate-950 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 rounded-xl transition-all shadow-md hover:shadow-lg ring-1 ring-white/50"
            >
              <Printer className="w-4 h-4 text-slate-950" />
              <span>Cetak Berkas Dinas (PDF)</span>
            </button>

            <button
              onClick={() => exportCasesToCSV(filteredCases, isAnonymized)}
              className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold text-sky-950 bg-white hover:bg-sky-50 border border-sky-300 rounded-xl transition-all shadow-xs"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Ekspor Excel</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Colorful Filter Period Box */}
      <div className="bg-gradient-to-r from-blue-50/90 via-sky-50/80 to-indigo-50/60 p-5 rounded-2xl border-2 border-blue-200 shadow-sm flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-blue-950 font-extrabold">
            <Calendar className="w-4 h-4 text-blue-700" />
            <span>Pilih Periode Laporan:</span>
          </div>

          <select
            value={selectedTahun}
            onChange={(e) => setSelectedTahun(e.target.value)}
            className="px-3 py-2 bg-white border border-blue-200 rounded-xl font-bold text-blue-950 shadow-xs focus:ring-2 focus:ring-blue-600"
          >
            <option value="2026">Tahun Anggaran 2026</option>
            <option value="2025">Tahun Anggaran 2025</option>
            <option value="2024">Tahun Anggaran 2024</option>
          </select>

          <select
            value={selectedBulan}
            onChange={(e) => setSelectedBulan(e.target.value)}
            className="px-3 py-2 bg-white border border-blue-200 rounded-xl font-bold text-blue-950 shadow-xs focus:ring-2 focus:ring-blue-600"
          >
            <option value="Semua">Semua Bulan (Laporan Tahunan)</option>
            <option value="01">Januari</option>
            <option value="02">Februari</option>
            <option value="03">Maret</option>
            <option value="04">April</option>
            <option value="05">Mei</option>
            <option value="06">Juni</option>
            <option value="07">Juli</option>
            <option value="08">Agustus</option>
            <option value="09">September</option>
            <option value="10">Oktober</option>
            <option value="11">November</option>
            <option value="12">Desember</option>
          </select>
        </div>

        <div className="text-blue-950 font-bold bg-white/80 px-3.5 py-1.5 rounded-xl border border-blue-200">
          Kasus Periode Ini: <span className="text-blue-700 font-mono text-sm tabular-nums font-black">{filteredCases.length}</span> Berkas Perkara
        </div>
      </div>

      {/* Tabel 1: Matriks Rekapitulasi Kasus Berdasarkan Bentuk Kekerasan & Kategori Korban */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border-2 border-blue-200 shadow-sm space-y-4">
        <div className="border-b border-blue-100 pb-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-blue-950">
              Matriks Rekapitulasi Kasus Berdasarkan Bentuk Kekerasan & Kategori Korban
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Format baku Sistem Informasi Pelayanan Kasus (SIPELKA) Dinas PMDP3A Kabupaten Nagekeo
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-blue-200">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-gradient-to-r from-sky-200 via-sky-100 to-blue-200 text-sky-950 border-b-2 border-sky-300 font-extrabold">
                <th className="py-3 px-3.5 text-left border-r border-sky-300 text-sky-950">
                  Bentuk Kekerasan
                </th>
                {kategoriList.map((kat) => (
                  <th
                    key={kat}
                    className="py-3 px-3.5 text-center border-r border-sky-300 font-bold text-sky-950"
                  >
                    {kat}
                  </th>
                ))}
                <th className="py-3 px-3.5 text-center bg-sky-300/70 font-black text-sky-950">
                  Total
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-100">
              {DAFTAR_BENTUK_KEKERASAN.map((bentuk) => {
                const style = getBentukKekerasanStyle(bentuk);
                return (
                  <tr key={bentuk} className="hover:bg-blue-50/50 transition-colors">
                    <td className="py-2.5 px-3.5 font-bold text-slate-800 border-r border-blue-100">
                      <span className="inline-flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`} />
                        <span>{bentuk}</span>
                      </span>
                    </td>
                    {kategoriList.map((kat) => {
                      const count = matrixStats.getMatrixCount(bentuk, kat);
                      return (
                        <td
                          key={kat}
                          className={`py-2.5 px-3 text-center font-mono tabular-nums border-r border-blue-100 ${
                            count > 0 ? 'font-black text-blue-950 bg-sky-50' : 'text-slate-400'
                          }`}
                        >
                          {count}
                        </td>
                      );
                    })}
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums font-black text-blue-950 bg-blue-50/80">
                      {matrixStats.getBentukTotal(bentuk)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-gradient-to-r from-blue-100 via-sky-100 to-blue-50 font-black text-blue-950 border-t-2 border-blue-300">
                <td className="py-3 px-3.5 border-r border-blue-200 uppercase tracking-wide">
                  TOTAL KORBAN TERLAYANI
                </td>
                {kategoriList.map((kat) => (
                  <td
                    key={kat}
                    className="py-3 px-3 text-center font-mono tabular-nums border-r border-blue-200 font-black text-blue-950"
                  >
                    {matrixStats.getKategoriTotal(kat)}
                  </td>
                ))}
                <td className="py-3 px-3 text-center font-mono tabular-nums text-slate-950 bg-amber-300 font-black text-sm">
                  {matrixStats.totalKorbanTerlayani}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Tabel 2: Data Kasus Berdasarkan Jumlah Korban dan Jumlah Pelaku */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border-2 border-blue-200 shadow-sm space-y-4">
        <div className="border-b border-blue-100 pb-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-800 flex items-center justify-center">
            <Table2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-blue-950 uppercase">
              Data Kasus Kekerasan Terhadap Perempuan dan Anak Berdasarkan Jumlah Korban dan Jumlah Pelaku
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Periode: {periodeLabel} (Termasuk dalam dokumen Cetak Berkas Dinas)
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-300">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-900 font-bold">
                <th rowSpan={3} className="border border-slate-300 px-3 py-2 text-left">
                  KECAMATAN
                </th>
                <th rowSpan={3} className="border border-slate-300 px-3 py-2 text-center">
                  Jumlah kasus
                </th>
                <th colSpan={4} className="border border-slate-300 px-3 py-1.5 text-center bg-cyan-600 text-white">
                  Jumlah Korban
                </th>
                <th rowSpan={3} className="border border-slate-300 px-3 py-2 text-center">
                  Jumlah
                </th>
                <th colSpan={4} className="border border-slate-300 px-3 py-1.5 text-center bg-cyan-600 text-white">
                  Jumlah Pelaku
                </th>
                <th rowSpan={3} className="border border-slate-300 px-3 py-2 text-center">
                  Jumlah
                </th>
              </tr>
              <tr className="bg-slate-50 text-slate-800 font-semibold">
                <th colSpan={2} className="border border-slate-300 px-2 py-1 text-center">Dewasa</th>
                <th colSpan={2} className="border border-slate-300 px-2 py-1 text-center">Anak</th>
                <th colSpan={2} className="border border-slate-300 px-2 py-1 text-center">Dewasa</th>
                <th colSpan={2} className="border border-slate-300 px-2 py-1 text-center">Anak</th>
              </tr>
              <tr className="bg-slate-50 text-slate-700 font-semibold">
                <th className="border border-slate-300 px-2 py-1 text-center">P</th>
                <th className="border border-slate-300 px-2 py-1 text-center">L</th>
                <th className="border border-slate-300 px-2 py-1 text-center">P</th>
                <th className="border border-slate-300 px-2 py-1 text-center">L</th>
                <th className="border border-slate-300 px-2 py-1 text-center">P</th>
                <th className="border border-slate-300 px-2 py-1 text-center">L</th>
                <th className="border border-slate-300 px-2 py-1 text-center">P</th>
                <th className="border border-slate-300 px-2 py-1 text-center">L</th>
              </tr>
            </thead>
            <tbody>
              {officialSummary.korbanPelakuRows.map((row) => (
                <tr key={row.kecamatan} className="hover:bg-blue-50/40">
                  <td className="border border-slate-300 px-3 py-1.5 font-semibold text-slate-800">
                    {row.kecamatan}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono font-bold text-slate-900">
                    {row.jumlahKasus}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">{row.korban.dewasaP}</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">{row.korban.dewasaL}</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">{row.korban.anakP}</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">{row.korban.anakL}</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono font-bold bg-slate-50">
                    {row.korban.total}
                  </td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">{row.pelaku.dewasaP}</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">{row.pelaku.dewasaL}</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">{row.pelaku.anakP}</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono">{row.pelaku.anakL}</td>
                  <td className="border border-slate-300 px-2 py-1.5 text-center font-mono font-bold bg-slate-50">
                    {row.pelaku.total}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 font-bold text-slate-950">
                <td className="border border-slate-300 px-3 py-2">Jumlah</td>
                <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                  {officialSummary.korbanPelakuTotals.jumlahKasus}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                  {officialSummary.korbanPelakuTotals.korban.dewasaP}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                  {officialSummary.korbanPelakuTotals.korban.dewasaL}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                  {officialSummary.korbanPelakuTotals.korban.anakP}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                  {officialSummary.korbanPelakuTotals.korban.anakL}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                  {officialSummary.korbanPelakuTotals.korban.total}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                  {officialSummary.korbanPelakuTotals.pelaku.dewasaP}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                  {officialSummary.korbanPelakuTotals.pelaku.dewasaL}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                  {officialSummary.korbanPelakuTotals.pelaku.anakP}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                  {officialSummary.korbanPelakuTotals.pelaku.anakL}
                </td>
                <td className="border border-slate-300 px-2 py-2 text-center font-mono">
                  {officialSummary.korbanPelakuTotals.pelaku.total}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Tabel 3: Data Kasus Kekerasan Menurut Jenis Kasus, Tempat Kejadian, Hubungan & Penyelesaian */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border-2 border-blue-200 shadow-sm space-y-5">
        <div className="border-b border-blue-100 pb-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <Table2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-blue-950 uppercase">
              Data Kasus Kekerasan Terhadap Perempuan dan Anak ({periodeLabel})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Rincian jenis kasus per kecamatan beserta rekapitulasi tempat kejadian, hubungan pelaku, dan penyelesaian
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-300">
          <table className="w-full text-[11px] border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-900 font-bold">
                <th rowSpan={3} className="border border-slate-300 px-2 py-1.5 text-center">NO</th>
                <th rowSpan={3} className="border border-slate-300 px-2.5 py-1.5 text-left">KECAMATAN</th>
                <th colSpan={15} className="border border-slate-300 px-2 py-1 text-center">JENIS KASUS KEKERASAN</th>
                <th colSpan={3} className="border border-slate-300 px-2 py-1 text-center">JUMLAH KASUS</th>
                <th rowSpan={3} className="border border-slate-300 px-2 py-1.5 text-center">TOTAL</th>
                <th rowSpan={3} className="border border-slate-300 px-2 py-1.5 text-center">KET</th>
              </tr>
              <tr className="bg-cyan-600 text-white font-bold">
                <th colSpan={3} className="border border-slate-300 px-2 py-1 text-center">FISIK</th>
                <th colSpan={3} className="border border-slate-300 px-2 py-1 text-center">PSIKIS</th>
                <th colSpan={3} className="border border-slate-300 px-2 py-1 text-center">SEKSUAL</th>
                <th colSpan={3} className="border border-slate-300 px-2 py-1 text-center">PENELANTARAN</th>
                <th colSpan={3} className="border border-slate-300 px-2 py-1 text-center">TPPO</th>
                <th rowSpan={2} className="border border-slate-300 px-2 py-1 text-center bg-slate-100 text-slate-800">Perempuan</th>
                <th colSpan={2} className="border border-slate-300 px-2 py-1 text-center bg-slate-100 text-slate-800">Anak</th>
              </tr>
              <tr className="bg-slate-50 text-slate-800 font-semibold">
                <th className="border border-slate-300 px-1.5 py-1 text-center">Perempuan</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Anak L</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Anak P</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Perempuan dewasa</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Anak L</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Anak P</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Perempuan</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Anak L</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Anak P</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Perempuan</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Anak L</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Anak P</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Perempuan</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Anak L</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">Anak P</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">L</th>
                <th className="border border-slate-300 px-1.5 py-1 text-center">P</th>
              </tr>
            </thead>
            <tbody>
              {officialSummary.jenisKasusRows.map((row) => (
                <tr key={row.kecamatan} className="hover:bg-blue-50/40">
                  <td className="border border-slate-300 px-2 py-1 text-center font-mono">{row.no}</td>
                  <td className="border border-slate-300 px-2.5 py-1 font-semibold text-slate-800 whitespace-nowrap">
                    {row.kecamatan}
                  </td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.fisik.perempuanDewasa || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.fisik.anakL || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.fisik.anakP || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.psikis.perempuanDewasa || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.psikis.anakL || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.psikis.anakP || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.seksual.perempuanDewasa || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.seksual.anakL || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.seksual.anakP || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.penelantaran.perempuanDewasa || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.penelantaran.anakL || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.penelantaran.anakP || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.tppo.perempuanDewasa || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.tppo.anakL || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono">{row.tppo.anakP || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono font-semibold">{row.jumlahKasus.perempuanDewasa || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono font-semibold">{row.jumlahKasus.anakL || 0}</td>
                  <td className="border border-slate-300 px-1.5 py-1 text-center font-mono font-semibold">{row.jumlahKasus.anakP || 0}</td>
                  <td className="border border-slate-300 px-2 py-1 text-center font-mono font-bold bg-slate-50">{row.total}</td>
                  <td className="border border-slate-300 px-2 py-1 text-left text-[10px] text-slate-600">
                    {row.keterangan || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-orange-400/90 text-slate-950 font-extrabold">
                <td colSpan={2} className="border border-slate-400 px-2.5 py-1.5 text-center tracking-widest">
                  J U M L A H
                </td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.fisik.perempuanDewasa}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.fisik.anakL}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.fisik.anakP}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.psikis.perempuanDewasa}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.psikis.anakL}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.psikis.anakP}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.seksual.perempuanDewasa}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.seksual.anakL}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.seksual.anakP}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.penelantaran.perempuanDewasa}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.penelantaran.anakL}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.penelantaran.anakP}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.tppo.perempuanDewasa}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.tppo.anakL}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.tppo.anakP}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.jumlahKasus.perempuanDewasa}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.jumlahKasus.anakL}</td>
                <td className="border border-slate-400 px-1.5 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.jumlahKasus.anakP}</td>
                <td className="border border-slate-400 px-2 py-1.5 text-center font-mono">{officialSummary.jenisKasusTotals.total}</td>
                <td className="border border-slate-400 px-2 py-1.5 text-center">-</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* 3 Sub-tabel Ringkasan */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2 text-xs">
          {/* Tempat Kejadian */}
          <div>
            <div className="font-bold text-slate-800 mb-1.5">Tempat Kejadian ;</div>
            <table className="w-full border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 font-bold text-slate-900">
                  <th className="border border-slate-300 px-2 py-1 text-center w-10">No</th>
                  <th className="border border-slate-300 px-2.5 py-1 text-left">Tempat Kejadian</th>
                  <th className="border border-slate-300 px-2 py-1 text-center w-20">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {officialSummary.tempatKejadianRows.map((item) => (
                  <tr key={item.label}>
                    <td className="border border-slate-300 px-2 py-1 text-center font-mono">{item.no}</td>
                    <td className="border border-slate-300 px-2.5 py-1">{item.label}</td>
                    <td className="border border-slate-300 px-2 py-1 text-center font-mono font-semibold">
                      {item.jumlah}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold italic">
                  <td colSpan={2} className="border border-slate-300 px-2.5 py-1 text-center">
                    Jumlah
                  </td>
                  <td className="border border-slate-300 px-2 py-1 text-center font-mono not-italic">
                    {officialSummary.tempatKejadianTotal}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Hubungan dengan korban */}
          <div>
            <div className="font-bold text-slate-800 mb-1.5">Hubungan dengan korban:</div>
            <table className="w-full border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 font-bold text-slate-900">
                  <th className="border border-slate-300 px-2 py-1 text-center w-10">No</th>
                  <th className="border border-slate-300 px-2.5 py-1 text-left">Hubungan</th>
                  <th className="border border-slate-300 px-2 py-1 text-center w-20">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {officialSummary.hubunganKorbanRows.map((item) => (
                  <tr key={item.label}>
                    <td className="border border-slate-300 px-2 py-1 text-center font-mono">{item.no}</td>
                    <td className="border border-slate-300 px-2.5 py-1">{item.label}</td>
                    <td className="border border-slate-300 px-2 py-1 text-center font-mono font-semibold">
                      {item.jumlah}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold italic">
                  <td colSpan={2} className="border border-slate-300 px-2.5 py-1 text-center">
                    Jumlah
                  </td>
                  <td className="border border-slate-300 px-2 py-1 text-center font-mono not-italic">
                    {officialSummary.hubunganKorbanTotal}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Penyelesaian */}
          <div>
            <div className="font-bold text-slate-800 mb-1.5">Penyelesaian:</div>
            <table className="w-full border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100 font-bold text-slate-900">
                  <th className="border border-slate-300 px-2 py-1 text-center w-10">No</th>
                  <th className="border border-slate-300 px-2.5 py-1 text-left">Status</th>
                  <th className="border border-slate-300 px-2 py-1 text-center w-20">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {officialSummary.penyelesaianRows.map((item) => (
                  <tr key={item.label}>
                    <td className="border border-slate-300 px-2 py-1 text-center font-mono">{item.no}</td>
                    <td className="border border-slate-300 px-2.5 py-1">{item.label}</td>
                    <td className="border border-slate-300 px-2 py-1 text-center font-mono font-semibold">
                      {item.jumlah}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold italic">
                  <td colSpan={2} className="border border-slate-300 px-2.5 py-1 text-center">
                    Jumlah
                  </td>
                  <td className="border border-slate-300 px-2 py-1 text-center font-mono not-italic">
                    {officialSummary.penyelesaianTotal}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Rekapitulasi Spasial per Kecamatan di Nagekeo */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border-2 border-blue-200 shadow-sm space-y-4">
        <div className="border-b border-blue-100 pb-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-blue-950">
              Distribusi Kasus Berdasarkan Wilayah Kecamatan di Kabupaten Nagekeo
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Analisis lokus kejadian untuk pertimbangan penetapan program sosialisasi dan advokasi
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {(() => {
            const countsByKecamatan = DAFTAR_KECAMATAN.map((k) => ({
              ...k,
              count: filteredCases.filter((c) => c.kecamatanTKP === k.nama).length
            }));
            const maxKecamatanCount = Math.max(...countsByKecamatan.map((k) => k.count), 0);

            return countsByKecamatan.map((k) => {
              const count = k.count;
              const pct = filteredCases.length > 0 ? Math.round((count / filteredCases.length) * 100) : 0;
              const isHighest = maxKecamatanCount > 0 && count === maxKecamatanCount;
              const style = getKecamatanStyle(k.nama, isHighest);

              return (
                <div
                  key={k.nama}
                  className={`p-4 rounded-2xl border-2 ${style.cardTheme} flex flex-col justify-between shadow-xs hover:shadow-md transition-all`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`} />
                        <div className={`font-extrabold text-sm truncate ${isHighest ? 'text-red-800' : 'text-blue-950'}`}>
                          Kec. {k.nama}
                        </div>
                      </div>
                      {isHighest && (
                        <span className="text-[10px] font-extrabold text-red-700 bg-red-100 border border-red-300 px-1.5 py-0.5 rounded-md shrink-0">
                          Terbanyak
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 pl-4">{k.ibukota}</div>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between">
                    <span className="text-slate-600 font-semibold">Kasus:</span>
                    <span className={`font-mono font-black px-2.5 py-1 rounded-lg border text-xs tabular-nums ${style.countBadge}`}>
                      {count} ({pct}%)
                    </span>
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </div>

      {/* Dokumen Pengesahan & Kop Surat Info with Synced Signatories (Hanya Kepala Dinas & Kepala Bidang) */}
      <div className="bg-gradient-to-r from-sky-100 via-blue-100 to-sky-200 text-sky-950 p-6 rounded-2xl border-2 border-sky-300 shadow-sm space-y-4">
        <div className="flex items-start gap-3">
          <Shield className="w-6 h-6 text-sky-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-bold text-sm text-sky-950">
              Pejabat Penandatangan Resmi Berkas Cetak Dinas PMDP3A Kab. Nagekeo
            </h3>
            <p className="text-xs text-slate-700 font-medium leading-relaxed">
              Seluruh berkas yang dicetak (Berita Acara Kasus maupun Cetak Berkas Dinas) disahkan dan ditandatangani oleh <strong>Kepala Dinas PMDP3A</strong> dan <strong>Kepala Bidang PPPA</strong> yang datanya terhubung otomatis dari menu Data Pegawai.
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-sky-300/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-white/85 rounded-xl border border-rose-200 shadow-2xs">
            <span className="text-[10px] font-bold text-rose-800 uppercase tracking-wider flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              <span>{signatories.kadis.jabatan}</span>
            </span>
            <div className="font-bold text-slate-900 mt-1">{signatories.kadis.nama}</div>
            <div className="text-[11px] text-slate-600 font-mono mt-0.5">
              NIP. {signatories.kadis.nip}
            </div>
          </div>

          <div className="p-3 bg-white/85 rounded-xl border border-amber-200 shadow-2xs">
            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
              <Award className="w-3.5 h-3.5" />
              <span>{signatories.kabid.jabatan}</span>
            </span>
            <div className="font-bold text-slate-900 mt-1">{signatories.kabid.nama}</div>
            <div className="text-[11px] text-slate-600 font-mono mt-0.5">
              NIP. {signatories.kabid.nip}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
