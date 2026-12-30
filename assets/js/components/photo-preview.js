// Menampilkan foto yang dipilih sebelum dikirim.

function hapusPratinjau(input) {
  const lama = input.nextElementSibling;
  if (!lama?.matches('.photo-preview')) return;
  URL.revokeObjectURL(lama.src);
  lama.remove();
}

export function pasangPratinjauFoto() {
  document.addEventListener('change', event => {
    const input = event.target;
    if (!input.matches('input[type="file"]')) return;

    hapusPratinjau(input);
    const file = input.files[0];
    if (!file?.type.startsWith('image/')) return;

    const foto = new Image();
    foto.className = 'photo-preview';
    foto.alt = 'Pratinjau foto';
    foto.src = URL.createObjectURL(file);
    input.after(foto);
  });
}
