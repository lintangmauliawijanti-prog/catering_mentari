// Dashboard owner: untung atau rugi, menu terlaris, dan omzet per bulan.
import { bulanSingkat, rupiah } from '../../core/format.js';
import { state } from '../../core/state.js';
import { jumlahkan, sudahDikonfirmasi, totalPesanan } from '../../core/order.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { kartuRingkasan } from '../../components/ui.js';
import { grafik, rupiahSingkat } from '../../components/chart.js';

const JUMLAH_TERLARIS = 5;
const JUMLAH_BULAN = 12;

/** Menjumlahkan nilai per kelompok. Hasilnya [[kelompok, jumlah], ...]. */
function kelompokkan(daftar, ambilKelompok, ambilNilai) {
  const hasil = new Map();
  for (const x of daftar) {
    const kelompok = ambilKelompok(x);
    hasil.set(kelompok, (hasil.get(kelompok) || 0) + ambilNilai(x));
  }
  return [...hasil];
}

/** Kode bulan (2026-12) yang berurutan tanpa bolong, maksimal 12 bulan terakhir. */
function urutanBulan(daftarKode) {
  if (!daftarKode.length) return [];
  const nomor = kode => Number(kode.slice(0, 4)) * 12 + Number(kode.slice(5)) - 1;
  const semua = daftarKode.map(nomor);
  const akhir = Math.max(...semua);
  const awal = Math.max(Math.min(...semua), akhir - JUMLAH_BULAN + 1);
  return Array.from({ length: akhir - awal + 1 }, (_, i) =>
    `${Math.floor((awal + i) / 12)}-${String((awal + i) % 12 + 1).padStart(2, '0')}`);
}

/** 2026-12 -> Des 2026 */
function namaBulan(kode) {
  const [tahun, bulan] = kode.split('-');
  return `${bulanSingkat(Number(bulan))} ${tahun}`;
}

/* ---------- untung atau rugi ---------- */
const hasilUsaha = selisih => {
  if (selisih === 0) return { tulisan: 'Impas', kelas: '' };
  return selisih > 0
    ? { tulisan: `▲ Untung ${rupiah(selisih)}`, kelas: 'profit--up' }
    : { tulisan: `▼ Rugi ${rupiah(-selisih)}`, kelas: 'profit--down' };
};

const KETERANGAN_WARNA = `
  <p class="chart__legend"><span class="chart__key"></span>Omzet <span class="chart__key chart__key--cost"></span>Pengeluaran</p>`;

function ringkasanUntung(omzet, keluar, bulanKosong) {
  if (!keluar) {
    return `<p class="profit">Untung atau rugi belum bisa dihitung</p>
      <p class="text-muted chart__unit">Belum ada pengeluaran yang dicatat di menu Pengeluaran.</p>`;
  }
  const { tulisan, kelas } = hasilUsaha(omzet - keluar);
  return `<p class="profit ${kelas}">${tulisan}${bulanKosong.length ? ' (sementara)' : ''}</p>
    <p class="text-muted chart__unit">Omzet ${rupiah(omzet)} dikurangi pengeluaran ${rupiah(keluar)}.</p>
    ${bulanKosong.length ? `<p class="text-muted chart__unit">Hasil ini belum lengkap: pengeluaran ${bulanKosong.map(namaBulan).join(', ')} belum dicatat.</p>` : ''}`;
}

function grafikUntungRugi(omzetPerBulan) {
  const omzet = new Map(omzetPerBulan);
  const keluar = new Map(kelompokkan(state.pengeluaran, x => x.tgl.slice(0, 7), x => x.jml));
  const total = peta => jumlahkan([...peta.values()], n => n);
  const bulanKosong = [...omzet.keys()].filter(b => !keluar.has(b));

  return grafik({
    judul: 'Untung atau Rugi per Bulan',
    satuan: 'Omzet dihitung menurut bulan acara, pengeluaran menurut tanggal dicatat',
    kelas: 'chart-card--wide',
    atas: ringkasanUntung(total(omzet), total(keluar), bulanKosong) + KETERANGAN_WARNA,
    tulisSumbu: rupiahSingkat,
    kolom: urutanBulan([...omzet.keys(), ...keluar.keys()]).map(b => {
      const masuk = omzet.get(b) || 0;
      const biaya = keluar.get(b) || 0;
      const { tulisan, kelas } = hasilUsaha(masuk - biaya);
      const catatan = !keluar.has(b)
        ? (masuk ? '<span class="chart__note text-muted">Pengeluaran belum dicatat</span>' : '')
        : `<span class="chart__note ${kelas}">${tulisan}</span>`;
      return {
        label: namaBulan(b),
        catatan,
        batang: [
          { nilai: masuk, tulisan: rupiahSingkat(masuk), lengkap: `Omzet ${rupiah(masuk)}` },
          { nilai: biaya, tulisan: rupiahSingkat(biaya), lengkap: `Pengeluaran ${rupiah(biaya)}`, jenis: 'cost' }
        ]
      };
    })
  });
}

export function dashboardOwner() {
  const { pesanan, pelanggan } = state;
  const dikonfirmasi = pesanan.filter(sudahDikonfirmasi);
  const terlaris = kelompokkan(dikonfirmasi, p => p.nama, p => p.jml)
    .sort(([, a], [, b]) => b - a)
    .slice(0, JUMLAH_TERLARIS);
  const perBulan = kelompokkan(dikonfirmasi, p => p.tgl.slice(0, 7), totalPesanan);
  const omzetBulan = new Map(perBulan);

  return halamanStaf({
    aktif: 'owner',
    judul: 'Dashboard Owner',
    keterangan: 'Ringkasan kinerja bisnis Catering Mentari.',
    isi: `
      ${kartuRingkasan([
        ['💰', 'Total Omzet', rupiah(jumlahkan(dikonfirmasi, totalPesanan))],
        ['📋', 'Total Pesanan', pesanan.length],
        ['✅', 'Pesanan Selesai', pesanan.filter(p => p.status === 'Selesai').length],
        ['👥', 'Pelanggan', pelanggan.length]
      ])}
      ${grafikUntungRugi(perBulan)}
      <div class="two-column">
        ${grafik({
          judul: 'Menu Terlaris',
          satuan: 'Jumlah porsi/box yang dipesan',
          kolom: terlaris.map(([nama, jumlah]) => ({ label: nama, batang: [{ nilai: jumlah, tulisan: jumlah.toLocaleString('id-ID') }] })),
          tulisSumbu: nilai => nilai.toLocaleString('id-ID')
        })}
        ${grafik({
          judul: 'Omzet per Bulan Acara',
          satuan: 'Dalam rupiah',
          kolom: urutanBulan(perBulan.map(([bulan]) => bulan)).map(bulan => {
            const omzet = omzetBulan.get(bulan) || 0;
            return { label: namaBulan(bulan), batang: [{ nilai: omzet, tulisan: rupiah(omzet) }] };
          }),
          tulisSumbu: rupiahSingkat
        })}
      </div>`
  });
}
