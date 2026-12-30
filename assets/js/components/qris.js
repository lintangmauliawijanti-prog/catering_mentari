// Gambar QRIS simulasi. Polanya selalu sama untuk nominal yang sama.

const UKURAN = 25;

const diSudut = (x, y) => (x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16);

function titikSudut(x, y) {
  const a = x > 16 ? x - 17 : x;
  const b = y > 16 ? y - 17 : y;
  const bingkai = a === 0 || a === 6 || b === 0 || b === 6;
  const tengah = a >= 2 && a <= 4 && b >= 2 && b <= 4;
  return bingkai || tengah;
}

export function gambarQris(nominal) {
  let benih = nominal % 9973 + 7;
  const acak = () => {
    benih = (benih * 1103515245 + 12345) & 0x7fffffff;
    return benih / 0x7fffffff;
  };

  let kotak = '';
  for (let y = 0; y < UKURAN; y++) {
    for (let x = 0; x < UKURAN; x++) {
      const terisi = diSudut(x, y) ? titikSudut(x, y) : acak() > 0.52;
      if (terisi) kotak += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
  }
  return `<svg class="qris" viewBox="-1 -1 27 27" role="img" aria-label="Kode QRIS">${kotak}</svg>`;
}
