// Empat kategori karya kreatif (Cinematic, 3D, Motion, Design). Daftar judul dari Portfolio PDF.
//
// Cara menambah video: isi `url` pada karya yang sesuai, tempel saja URL dari browser.
// Yang didukung: YouTube (watch, youtu.be, shorts), Instagram (post, reel, tv),
// Google Drive (file/d/.../view), Vimeo, dan TikTok. Contoh:
//   { title: 'After Movie Genbi Night 2026', url: 'https://www.instagram.com/reel/XXXXXXXX/' },
//   { title: 'Head Explode VFX Short Video',  url: 'https://youtu.be/XXXXXXXXXXX' },
// `thumb` (kunci di images.js) mengunci gambar kartunya; tanpa itu dipakai poster YouTube.
// `hq: true` = YouTube tidak punya poster ukuran penuh untuk video itu.
// `previews` = render tambahan yang ikut tampil di dialognya.
// `clip` = cuplikan beberapa detik tanpa suara yang diputar di halaman (tools/film/loops.sh). Tanpa itu
// karyanya tampil sebagai gambar diam. Klip `opening` dibuat oleh tools/film/render.sh.
export const creative = [
  {
    id: 'cinematic', title: 'Cinematic',
    text: 'After movie, cinematography, short movie, dan VFX. Penyutradaraan, pengambilan gambar, penyuntingan, sound design, dan color grading.',
    more: true,
    items: [
      { title: 'After Movie Orientasi Asrama 2025', url: 'https://youtu.be/HF6AeH16qT0', clip: '/images/clips/after-movie-orientasi.mp4' },
      { title: 'Teaser Orientasi Asrama 2025', url: 'https://youtu.be/MMkrpJ0C4UY', clip: '/images/clips/teaser-orientasi.mp4' },
      { title: 'After Movie Genbi Night 2026', url: 'https://youtu.be/cKywpYLCYM0', clip: '/images/clips/genbi-night.mp4' },
      { title: 'Cinematography IBAF UPI Expo 2026', url: 'https://youtu.be/mapxJG4ZONA', clip: '/images/clips/ibaf-expo.mp4' },
      { title: 'After Movie Malam Keakraban Asrama 2025', url: 'https://youtu.be/yRB18kzD4cI', hq: true },
      { title: 'After Movie Bakti Sosial Asrama 2025', url: 'https://youtu.be/AFo_xC158aQ' },
      { title: 'After Movie Gebyar Ramadhan 2025', url: 'https://youtu.be/43NzqY8sKyg', hq: true },
      { title: 'Cinematography Tari Tradisional', url: 'https://youtu.be/NA7yZiGsEII', clip: '/images/clips/tari.mp4' },
      { title: 'Short Movie Fantasy Theme, 30 menit', url: 'https://youtu.be/HN16RZ3S1OM', clip: '/images/clips/short-movie.mp4' },
      { title: 'Head Explode VFX Short Video', url: 'https://youtu.be/KRtnu9bvbgs' },
      { title: 'VFX Commission Super Power', url: 'https://youtu.be/r27mf5YhOug', clip: '/images/clips/super-power.mp4' },
      { title: 'Video Microteaching LIDM UPI 2025', url: 'https://youtu.be/V-bXqz4Wwqs' },
      { title: 'Video Simulasi Pembelajaran Tatap Muka (PAT) MTsN 1 Banyuwangi, karya saat MTs', url: 'https://youtu.be/ZHsNNpx2r_8' },
    ],
  },
  {
    id: 'model3d', title: '3D',
    text: 'Pemodelan dan render 3D: logo, bangunan, ruangan, dan diorama, lengkap dengan pencahayaan dan material.',
    items: [
      { title: '3D Logo Kabinet Adhyayana Asrama UPI 2025', url: 'https://youtu.be/ok1ee64_Exw', hq: true },
      {
        title: '3D Gedung Asrama UPI', url: 'https://youtu.be/beqFirOuV7o', clip: '/images/clips/3d-asrama.mp4', thumb: '3d-asrama-depan',
        previews: ['3d-asrama-depan', '3d-asrama-samping', '3d-asrama-fasad', '3d-asrama-kamar', '3d-asrama-meja'],
      },
      {
        title: '3D Small Isometric Beach', url: 'https://youtu.be/dxlJYzWW3Qc', clip: '/images/clips/3d-pantai.mp4', thumb: '3d-pantai-isometrik',
        previews: ['3d-pantai-isometrik', '3d-pantai-pondok', '3d-pantai-meja', '3d-pantai-malam'],
      },
      {
        title: '3D House in Jungle, Night and Day', url: 'https://youtu.be/4I0BmvCEn4o', clip: '/images/clips/3d-rumah.mp4', thumb: '3d-rumah-siang',
        previews: ['3d-rumah-siang', '3d-rumah-dekat', '3d-rumah-malam', '3d-rumah-gelap'],
      },
      { title: '3D Simulasi RECLAIM (PKM-VGK)', url: 'https://youtu.be/QvC3nx21HAI', thumb: 'reclaim-blender' },
      { title: 'Animated Storytelling 3D (DIMASTI AMLI 2026)', url: 'https://youtu.be/RFJFcuWppN8', clip: '/images/clips/storytelling-3d.mp4' },
    ],
  },
  {
    id: 'motion', title: 'Motion',
    text: 'Motion graphic dan animasi bercerita: twibbon animasi, logo entrance, mograph, dan video storytelling berbasis STEM.',
    more: true,
    items: [
      { title: 'Video Pembuka Portofolio (45 detik)', url: '/intro/opening-45.mp4', clip: '/images/clips/opening.mp4', thumb: 'motion-intro' },
      { title: 'Twibbon Orientasi Asrama 2025', url: 'https://youtube.com/shorts/vW4hjjaTk3w' },
      { title: 'Logo Entrance DPM KEMAKOM UPI 2025', url: 'https://youtu.be/S2QkIUqsNEk' },
      { title: 'Animated Mograph Sosialisasi Aspirasi', url: 'https://youtu.be/ojDl7Xh4zVA', clip: '/images/clips/mograph-aspirasi.mp4' },
      { title: 'Motion Graphic Sistem Operasi', url: 'https://youtu.be/Fn78n2xAM7Q' },
      { title: 'Animated Storytelling Educational Video (DIMASTI AMLI 2025)', url: 'https://youtu.be/CODfqjJPLc0', clip: '/images/clips/storytelling-2025.mp4' },
      { title: 'Video Project Introduction RECLAIM (PKM-VGK)', url: 'https://youtu.be/9-bovWanRYs' },
      { title: 'Video The Creators Behind the Project RECLAIM (PKM-VGK)', url: 'https://youtu.be/CrwyAHrYXNw', clip: '/images/clips/reclaim-creators.mp4' },
      { title: 'Video Luaran Akhir RECLAIM (PKM-VGK AMLI 2026)', url: 'https://youtu.be/z1a8KZ65usI' },
    ],
  },
  {
    id: 'design', title: 'Design',
    text: 'Aset desain dan ilustrasi: poster, vector art, maskot, desain UI aplikasi, peta, dan logo.',
    // Karya desain berupa gambar: `image` (kunci di images.js) ditampilkan langsung, tanpa `url` video.
    // `ratio` = lebar dibagi tinggi gambar itu, supaya papan tempelnya tidak melompat saat gambar dimuat.
    // Bila satu karya punya beberapa gambar, pakai `tabs: [{ label, image }]`.
    items: [
      { title: 'Poster Brutalism Calisthenics: No Weights, Pills, Shakes', image: 'design-poster-calisthenics', ratio: 0.8 },
      {
        // aset 2D untuk media pembelajaran unplugged inkART; tab = lembar aset
        title: 'Character Design 2D untuk inkART', image: 'ink-monster', ratio: 2.3,
        tabs: [
          { label: 'Monster', image: 'ink-monster' },
          { label: 'Poligon', image: 'ink-poligon' },
          { label: 'Alam dan lingkungan', image: 'ink-alam' },
          { label: 'Hewan', image: 'ink-hewan' },
          { label: 'Kendaraan dan tokoh', image: 'ink-kendaraan-tokoh' },
        ],
      },
      { title: 'Vector Art 2D: karakter manusia', image: 'design-vector-karakter', ratio: 0.8 },
      { title: 'Drawing: karakter Perry, maskot tas belanja', image: 'design-maskot', ratio: 1 },
      { title: 'Desain UI aplikasi Calisthenics (Calisknow)', image: 'design-ui-app', ratio: 1 },
      {
        // layar-layar aplikasi StudyDuel
        title: 'Desain UI/UX aplikasi StudyDuel', image: 'studyduel', ratio: 2.33,
        tabs: [
          { label: 'Masuk dan daftar', image: 'studyduel-ui-masuk' },
          { label: 'Beranda, toko, dan gacha', image: 'studyduel-ui-beranda' },
          { label: 'Mode duel', image: 'studyduel-ui-duel' },
          { label: 'Teman, profil, dan badge', image: 'studyduel-ui-profil' },
        ],
      },
      { title: 'Logo RECLAIM', image: 'design-logo-reclaim', ratio: 0.96 },
      { title: 'Logo REconsume', image: 'design-logo-reconsume', ratio: 1.27 },
      {
        // satu karya, beberapa gambar: `image` = sampulnya
        title: 'KulitYea: Logo dan Kemasan Tropical Orange', image: 'design-kulityea-kemasan', ratio: 0.96,
        tabs: [
          { label: 'Logo', image: 'design-kulityea-logo' },
          { label: 'Kemasan', image: 'design-kulityea-kemasan' },
        ],
      },
      {
        // poster organisasi PKPMI Bandung (Persatuan Kebangsaan Pelajar Malaysia di Indonesia, Cawangan Bandung)
        title: 'Desain Poster PKPMI Bandung', image: 'design-pkpmi-santunan', ratio: 0.8,
        tabs: [
          { label: 'Santunan', image: 'design-pkpmi-santunan' },
          { label: 'Kebajikan', image: 'design-pkpmi-kebajikan' },
          { label: 'Berbagi Rezeki', image: 'design-pkpmi-berbagi' },
          { label: 'Cawangan Bandung', image: 'design-pkpmi-cawangan' },
          { label: 'Terima Kasih', image: 'design-pkpmi-terimakasih' },
        ],
      },
    ],
  },
]
