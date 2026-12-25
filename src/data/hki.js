// Surat Pencatatan Ciptaan untuk video RECLAIM. Angka dan tanggal disalin dari suratnya.
// Alamat, tanda tangan, dan kode QR di gambar sudah ditutup: jangan pernah unggah versi aslinya.
export const hki = {
  title: 'Hak cipta RECLAIM tercatat di Kementerian Hukum',
  text: 'Ini surat pencatatan ciptaan untuk video gagasan konstruktif tim saya, Juara 2 PKM-VGK AMLI 2026. Bagian saya di tim: konsep teknologi, desain UI/UX, serta animasi dan visualisasinya.',
  // urutannya sama dengan ROWS di components/hki/sheet.js
  facts: [
    { label: 'Jenis ciptaan', value: 'Karya rekaman video' },
    { label: 'Pertama diumumkan', value: '20 Oktober 2026, Kota Bandung' },
    { label: 'Pelindungan', value: '50 tahun sejak pertama diumumkan' },
    { label: 'Nomor pencatatan', value: '001598465' },
  ],
  note: 'Alamat, tanda tangan, dan kode QR saya tutup demi privasi.',
  alt: 'Surat Pencatatan Ciptaan nomor 001598465 dari Kementerian Hukum Republik Indonesia untuk video RECLAIM',
  detail: {
    facts: {
      'Nomor pencatatan': '001598465',
      Permohonan: 'EC002026222719, 6 November 2026',
      Jenis: 'Karya rekaman video',
      Diumumkan: '20 Oktober 2026, Kota Bandung',
      Pelindungan: '50 tahun sejak pertama diumumkan',
      'Pencipta dan pemegang': 'Tasya Alya Kamila, Muhamad Akbar Imron, dan tiga anggota tim',
    },
    paragraphs: [
      'Judul ciptaan: Video Gagasan Konstruktif: Precision Land Restoration dan Circular Improvement Berbasis STEM untuk Rehabilitasi Lahan Pascatambang guna Mendukung Kemandirian Pangan.',
      'Di tim RECLAIM saya mengerjakan konsep teknologinya (dashboard dan sistem pendukung keputusan), desain UI/UX, serta animasi dan visualisasi di dalam video.',
    ],
    points: [],
    proofs: [
      { image: 'hki-reclaim', title: 'Surat Pencatatan Ciptaan. Alamat, tanda tangan, dan kode QR ditutup demi privasi.' },
      { type: 'video', embed: 'https://www.youtube.com/embed/z1a8KZ65usI', poster: 'https://i.ytimg.com/vi/z1a8KZ65usI/hqdefault.jpg', title: 'Video yang dicatatkan: RECLAIM, luaran akhir PKM-VGK AMLI 2026' },
      { type: 'video', embed: 'https://www.youtube.com/embed/QvC3nx21HAI', poster: 'https://i.ytimg.com/vi/QvC3nx21HAI/hqdefault.jpg', title: 'Simulasi 3D RECLAIM' },
      { image: 'award-pkm-juara2', title: 'Pengumuman Juara 2 PKM-VGK AMLI, bersama tim di FPMIPA UPI' },
    ],
    links: [{ label: 'Instagram @pkmamli.reclaim', href: 'https://www.instagram.com/pkmamli.reclaim/' }],
  },
}

// Foto cetak di dinding prestasi. `mark` = capaian, `at` = ajangnya; `size` = [tinggi foto, panjang tali] dalam svh.
export const wall = [
  { id: 'impact', mark: 'Juara 1', at: 'Learning Innovation, IMPACT 2026', level: 'Internasional', image: 'award-impact-trophy', ratio: 0.75, size: [50, 5] },
  { id: 'pkm-vgk', mark: 'Juara 2', at: 'PKM-VGK AMLI 2026, lewat RECLAIM', level: 'Nasional', image: 'award-pkm-juara2', ratio: 0.72, size: [44, 10] },
  { id: 'riseup', mark: 'Pendanaan', at: 'Rise Up Fest 2026, untuk KulitYea', level: 'Kompetisi bisnis', image: 'riseup-tim-teh', ratio: 1.5, size: [34, 7] },
  { id: 'dimasti', mark: 'Harapan 1', at: 'Story telling STEM, DIMASTI AMLI 2025', level: 'Nasional', image: 'dimasti-pose', ratio: 0.75, size: [47, 4] },
  { id: 'pkm-gft', mark: 'Perunggu', at: 'PKM-GFT AMLI 2025', level: 'Nasional', image: 'gft-awards', ratio: 0.75, size: [42, 11] },
  { id: 'lidm', mark: 'Finalis', at: 'LIDM UPI 2025', level: 'Kategori microteaching', image: 'lidm-tim', ratio: 0.75, size: [45, 6] },
  { id: 'genbi-beasiswa', mark: 'Beasiswa', at: 'Bank Indonesia, GenBI', level: 'Aktif', image: 'genbi-putih', ratio: 0.82, size: [46, 9] },
]
