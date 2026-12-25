// Letakkan file PDF di folder public/docs/ dengan nama persis seperti di bawah,
// lalu halaman otomatis menampilkan tombol Pratinjau dan Unduh.
// `pages` = gambar tiap halaman (kunci di images.js), dipakai di HP yang tidak bisa menampilkan PDF.
export const documents = [
  {
    id: 'cv',
    title: 'Curriculum Vitae',
    text: 'Ringkasan pendidikan, organisasi, asistensi, dan prestasi.',
    file: '/docs/CV-Muhamad-Akbar-Imron.pdf?v=20261214b',
    download: 'CV-Muhamad-Akbar-Imron.pdf',
    pages: ['doc-cv'],
  },
  {
    id: 'portfolio',
    title: 'Portfolio',
    text: 'Kumpulan proyek website, software, motion graphic, video, dan 3D.',
    file: '/docs/Portfolio-Muhamad-Akbar-Imron.pdf?v=20261214b',
    download: 'Portfolio-Muhamad-Akbar-Imron.pdf',
    pages: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `doc-porto-${n}`),
  },
]
