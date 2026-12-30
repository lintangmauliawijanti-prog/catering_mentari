// Ikon SVG.

export const LOGO = '<svg viewBox="0 0 40 34" width="38" height="32" aria-hidden="true"><path d="M10 27h20v-6a8 8 0 0 0 2-14 9 9 0 0 0-16-2 8 8 0 0 0-6 16z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M10 31h20" stroke="#f28c1b" stroke-width="3" stroke-linecap="round"/></svg>';

const ikonGaris = (jalur, ukuran, tebal) =>
  `<svg viewBox="0 0 24 24" width="${ukuran}" height="${ukuran}" fill="none" stroke="currentColor" stroke-width="${tebal}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${jalur}"/></svg>`;

export const IKON_KEMBALI = ikonGaris('M20 12H4M11 5l-7 7 7 7', 21, 2.4);
export const IKON_KELUAR = ikonGaris('M10 4H5v16h5M10 12h10M16 8l4 4-4 4', 19, 2.2);
export const IKON_MATA = ikonGaris('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6z', 20, 2);
export const IKON_MATA_SILANG = ikonGaris('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6zM4 4l16 16', 20, 2);
