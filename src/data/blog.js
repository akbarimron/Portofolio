// Tulisan di /blog. Terjemahan Inggris ada di i18n/en/blog.js (kunci = id, `body` digabung per indeks,
// jadi urutan dan jumlah blok harus sama).
// Blok body:
//   { p: 'teks' }                       paragraf
//   { h: 'judul' }                      subjudul
//   { list: ['butir', ...] }            daftar
//   { code: 'teks', lang: 'bash' }      kode (tidak diterjemahkan)
//   { image: 'kunci images.js', caption: 'teks' }
// `scene` = gambar bergerak di components/blog/scenes.js (vault, mcp, server, skills), `caption` = keterangannya.
export const posts = [
  {
    id: 'obsidian-otak-kedua',
    date: '2026-12-14',
    title: 'Obsidian sebagai otak kedua',
    summary: 'Ringkasan cara saya menyusun catatan kuliah, proyek, dan referensi AI dalam satu graf yang terhubung.',
    scene: 'vault',
    caption: 'Bola catatan dari vault saya yang sebenarnya. Titik oranye adalah catatan tentang AI, garisnya tautan antar-catatan.',
    tags: ['Obsidian', 'Catatan'],
    body: [
      { p: 'Catatan kuliah, proyek, dan referensi alat AI saya kumpulkan dalam satu vault Obsidian yang tersinkron antar-perangkat, sehingga ide maupun materi bisa diakses kapan saja dari laptop maupun ponsel.' },
      { h: 'Highlight sistem catatan' },
      { list: ['Pengelompokan sederhana berdasarkan bidang utama: perkuliahan, proyek, referensi teknologi/AI, dan catatan belajar mandiri.', 'Tautan [[wikilink]] dipakai untuk menghubungkan catatan rapat, rancangan proyek, dan progres agar tidak tercecer.', 'Format Markdown murni membuat catatan tetap ringan, tahan lama, dan mudah dibaca ulang oleh alat bantu maupun agen AI.'] },
    ],
  },
  {
    id: 'mcp-server',
    date: '2026-12-13',
    title: 'MCP: menghubungkan agen AI ke Figma, Blender, dan Unity',
    summary: 'Highlight bagaimana Model Context Protocol memberi agen AI akses langsung ke alat desain, 3D, dan game.',
    scene: 'mcp',
    caption: 'Agen di tengah, aplikasi yang bisa dijangkaunya lewat MCP di sekelilingnya.',
    tags: ['MCP', 'Agen AI'],
    body: [
      { p: 'Agen AI standar umumnya hanya bekerja di teks dan kode. Dengan MCP (Model Context Protocol), agen dapat berinteraksi langsung dengan aplikasi kreatif dan teknis seperti Figma, Blender, maupun Unity.' },
      { h: 'Highlight alur lintas alat' },
      { list: ['Desain UI/UX: membaca struktur komponen dan mempercepat iterasi desain lewat Figma MCP.', 'Aset 3D: membantu merapikan, mengatur, dan mengekspor aset melalui Blender MCP.', 'Pengembangan game: menghubungkan aset dan kebutuhan scene langsung ke Unity MCP atau Godot MCP.'] },
      { h: 'Catatan singkat' },
      { list: ['Alat yang saling tersambung memangkas banyak pekerjaan repetitif antar-aplikasi.', 'Hasil kerja agen tetap perlu diperiksa secara visual dan fungsional sebelum dipakai di proyek nyata.'] },
    ],
  },
  {
    id: 'agen-cli',
    date: '2026-12-12',
    title: 'Agen AI dan home server pribadi di laptop',
    summary: 'Highlight alat AI harian dan cara saya memanfaatkan laptop menjadi home server untuk proyek web dan catatan.',
    scene: 'server',
    caption: 'Laptop yang jadi home server. Situs publik keluar lewat Cloudflare Tunnel, layanan pribadi hanya lewat Tailscale.',
    tags: ['Agen AI', 'Home Server'],
    body: [
      { p: 'Dalam pekerjaan sehari-hari, saya memadukan beberapa agen AI sesuai kebutuhannya: ada yang untuk coding di terminal, ada yang untuk eksperimen di IDE, ada juga yang jadi asisten cepat buat merapikan alur kerja.' },
      { h: 'Highlight alat yang dipakai' },
      { list: ['Claude Code: membantu pengerjaan kode, skrip, dan pengujian proyek langsung dari terminal.', 'Antigravity (Gemini): lingkungan IDE berbasis agen untuk pengembangan web, animasi, dan riset.', 'Asisten CLI dan chat: membantu otomasi ringan serta akses cepat saat sedang jauh dari meja kerja.'] },
      { h: 'Home server yang berjalan di laptop' },
      { p: 'Untuk kebutuhan hosting pribadi dan eksperimen, saya menjalankan home server di sebuah laptop yang disetel aktif 24/7. Di dalamnya berjalan beberapa layanan berbasis container, mulai dari situs portofolio, hosting proyek web, hingga sinkronisasi catatan.' },
      { h: 'Highlight pengelolaan' },
      { list: ['Layanan publik dan layanan pribadi dipisah jalurnya: akses publik lewat Cloudflare Tunnel, sedangkan akses pribadi lewat Tailscale.', 'Data sensitif dan kredensial selalu dipisahkan dari percakapan agen agar keamanan tetap terjaga.'] },
    ],
  },
  {
    id: 'skill-agen',
    date: '2026-12-11',
    title: 'Skill: instruksi yang bisa dipakai ulang oleh agen',
    summary: 'Ringkasan cara menyusun paket instruksi (SKILL.md) agar kualitas kerja agen AI tetap konsisten.',
    scene: 'skills',
    caption: 'Agen mengambil satu skill yang cocok dengan tugasnya, sisanya tetap di laci.',
    tags: ['Skill', 'Agen AI'],
    body: [
      { p: 'Skill adalah kumpulan instruksi dan panduan ringkas dalam file SKILL.md untuk jenis tugas tertentu. Agen hanya memuat skill saat konteksnya relevan, sehingga percakapan tetap fokus dan tidak bertele-tele.' },
      { h: 'Highlight kategori skill' },
      { list: ['Desain, UI/UX, dan motion: menjaga tipografi, kontras, serta ritme visual tetap rapi.', 'Pengembangan web dan kode: standar arsitektur, integrasi API, dan pengujian.', 'Otomasi, 3D, dan dokumentasi: mempercepat alur kerja teknis yang berulang.'] },
      { h: 'Skill dan peran kerja' },
      { p: 'Selain skill yang menjelaskan cara pengerjaan, saya juga memisahkan peran atau gaya kerja agar hasilnya sesuai konteks, entah itu kode produksi, eksplorasi desain, atau penulisan teknis.' },
    ],
  },
]

export const postById = (id) => posts.find((p) => p.id === id)
