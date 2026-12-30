// Kalender jadwal pesanan.
import { BULAN, esc, tanggal, tanggalIso } from '../../core/format.js';
import { state, namaPelanggan } from '../../core/state.js';
import { muatUlang } from '../../core/navigation.js';
import { daftarAksi } from '../../core/events.js';
import { halamanStaf } from '../../components/staff-layout.js';
import { badge } from '../../components/ui.js';

const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

let bulanTampil = null; // { tahun, bulan }, bulan dimulai dari 0
let hariTerpilih = null; // contoh: 2026-12-27

const pesananAktif = () => state.pesanan.filter(p => p.status !== 'Dibatalkan');
const duaAngka = angka => String(angka).padStart(2, '0');

/** Kalender dibuka pada bulan pesanan paling awal. */
function bulanAwal() {
  const [tahun, bulan] = (pesananAktif().map(p => p.tgl).sort()[0] || tanggalIso()).split('-');
  return { tahun: Number(tahun), bulan: Number(bulan) - 1 };
}

/* ---------- tampilan ---------- */
function selKalender({ tahun, bulan }) {
  const jumlahHari = new Date(tahun, bulan + 1, 0).getDate();
  const kosongDiAwal = (new Date(tahun, bulan, 1).getDay() + 6) % 7; // minggu dimulai hari Senin
  const adaAcara = new Set(pesananAktif().map(p => p.tgl));

  const hari = Array.from({ length: jumlahHari }, (_, i) => {
    const iso = `${tahun}-${duaAngka(bulan + 1)}-${duaAngka(i + 1)}`;
    const kelas = adaAcara.has(iso) ? ' calendar__day--has-event' : '';
    return `<button type="button" class="calendar__day${kelas}" aria-pressed="${hariTerpilih === iso}" aria-label="${tanggal(iso)}" data-click="pilihHari" data-tanggal="${iso}">${i + 1}</button>`;
  });
  return '<span></span>'.repeat(kosongDiAwal) + hari.join('');
}

const barisAcara = p => `
  <div class="detail-row">
    <span><b>${esc(namaPelanggan(p.uid))}</b><br>${esc(p.nama)} (${p.jml})<br><small class="text-muted">${p.jam} WIB · ${esc(p.lokasi)}</small></span>
    ${badge(p.status)}
  </div>`;

export function halamanJadwal() {
  bulanTampil ??= bulanAwal();
  const acara = pesananAktif().filter(p => p.tgl === hariTerpilih);
  return halamanStaf({
    aktif: 'admin/jadwal',
    judul: 'Jadwal Pesanan',
    keterangan: 'Lihat dan atur jadwal acara catering.',
    isi: `
      <div class="two-column">
        <section class="card">
          <div class="calendar__header">
            <button type="button" class="icon-button" aria-label="Bulan sebelumnya" data-click="gantiBulan" data-selisih="-1">◀</button>
            <h2 class="card__title">${BULAN[bulanTampil.bulan]} ${bulanTampil.tahun}</h2>
            <button type="button" class="icon-button" aria-label="Bulan berikutnya" data-click="gantiBulan" data-selisih="1">▶</button>
          </div>
          <div class="calendar__grid">
            ${HARI.map(h => `<small class="text-muted">${h}</small>`).join('')}
            ${selKalender(bulanTampil)}
          </div>
        </section>
        <section class="card">
          <h2 class="card__title">${hariTerpilih ? 'Jadwal ' + tanggal(hariTerpilih) : 'Jadwal acara'}</h2>
          ${acara.map(barisAcara).join('') || '<p class="text-muted">Pilih tanggal bertanda hijau untuk melihat jadwal.</p>'}
        </section>
      </div>`
  });
}

/* ---------- proses ---------- */
function gantiBulan({ selisih }) {
  const baru = new Date(bulanTampil.tahun, bulanTampil.bulan + Number(selisih), 1);
  bulanTampil = { tahun: baru.getFullYear(), bulan: baru.getMonth() };
  muatUlang();
}

function pilihHari({ tanggal: iso }) {
  hariTerpilih = iso;
  muatUlang();
}

daftarAksi({ gantiBulan, pilihHari });
