// Mengecilkan foto di browser sebelum dikirim, supaya upload cepat.

const KUALITAS = 0.72;

/** Mengubah file foto menjadi data JPEG dengan sisi terpanjang `maks` piksel. */
export async function perkecilFoto(file, maks) {
  const alamat = URL.createObjectURL(file);
  try {
    const foto = new Image();
    foto.src = alamat;
    await foto.decode();

    const skala = Math.min(1, maks / Math.max(foto.naturalWidth, foto.naturalHeight));
    const kanvas = document.createElement('canvas');
    kanvas.width = foto.naturalWidth * skala;
    kanvas.height = foto.naturalHeight * skala;
    kanvas.getContext('2d').drawImage(foto, 0, 0, kanvas.width, kanvas.height);
    return kanvas.toDataURL('image/jpeg', KUALITAS);
  } catch {
    throw new Error('Foto tidak bisa dibaca. Gunakan file JPG atau PNG.');
  } finally {
    URL.revokeObjectURL(alamat);
  }
}
