// Notifikasi singkat di bawah layar.

const LAMA_TAMPIL = 2200;
let pengatur;

export function toast(pesan) {
  const elemen = document.querySelector('#toast');
  elemen.textContent = pesan;
  elemen.classList.add('toast--visible');
  clearTimeout(pengatur);
  pengatur = setTimeout(() => elemen.classList.remove('toast--visible'), LAMA_TAMPIL);
}
