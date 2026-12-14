# Portofolio Muhamad Akbar Imron

React 19 + Vite + Tailwind v4. Animasi dengan `motion`, scene dan karakter 3D dengan `three` + `@react-three/fiber`. Satu backend kecil untuk form kontak (`server/`).

## Halaman

| Alamat | Isi |
| --- | --- |
| `/` | Hero 3D, Tentang, **Aplikasi & Web**, **Game**, Teknologi, **Kerja dengan agen AI**, pintu ke halaman lain, CV, Kontak |
| `/karya` | Karya kreatif per jenis: Video Sinematik, 3D, Motion Graphic, Desain Grafis |
| `/kuliah` | Akademik, Organisasi & Asistensi, Prestasi, Penelitian Dosen |
| `/blog`, `/blog/<id>` | Tulisan tentang alat yang dipakai (Obsidian, MCP, agen CLI, skill, Sculta). Isi di `src/data/blog.js`, Inggris di `src/i18n/en/blog.js` |

Router-nya kecil dan tanpa library (`src/lib/router.js`); Caddy sudah menjawab alamat apa pun dengan `index.html`, jadi `/karya` bisa dibuka langsung atau dibagikan. Proyek dengan `kind: 'game'` di `src/data/projects.js` masuk ke section Game, sisanya ke Aplikasi & Web. Menu ada di `src/data/nav.js`.

## Tampilan 3D

- Tema gelap sinematik: token warna di `src/index.css` (`canvas` latar, `ink` teks, `royal` aksen ember, `sky` periwinkle).
- Hero empat lapis: scene three.js real-time (`src/components/three/HeroScene.jsx`), nama raksasa, karakter 3D (`public/hero/akbar-3d.webp`, dibuat dengan Nano Banana 3 dari foto Anda), lalu objek dekat lensa. Semua bergerak mengikuti kursor dan scroll.
- Scene yang sama dipakai di judul halaman `/karya` dan `/kuliah` serta di Kontak. Kanvas baru dimuat saat terlihat dan berhenti saat keluar layar.

## Intro motion graphic

Saat pengunjung pertama kali masuk, video 30 detik (`public/intro/`) diputar layar penuh (`src/components/IntroVideo.jsx`): muted, autoplay, playsinline, dengan tombol **Lewati intro** dan tombol Escape. Hanya sekali per sesi browser (`sessionStorage` kunci `intro-seen`). Pengunjung dengan `prefers-reduced-motion`, atau browser yang menolak autoplay, langsung masuk ke situs. Video yang sama ada di `/karya` bagian Motion Graphic (file lokal diputar dengan `<video>`, posternya `<nama>-poster.webp`).

File dibuat dari master 1080p (12 MB) dengan ffmpeg:

```bash
ffmpeg -i master.mp4 -vf scale=1280:-2 -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -an public/intro/intro.mp4
ffmpeg -i master.mp4 -vf scale=1280:-2 -c:v libvpx-vp9 -b:v 0 -crf 42 -row-mt 1 -an public/intro/intro.webm
ffmpeg -ss 2.6 -i master.mp4 -frames:v 1 -vf scale=1280:-2 -c:v libwebp -quality 78 public/intro/intro-poster.webp
```

## Section agen AI dan graf vault

Angka di section "Kerja harian dengan agen AI" (`src/data/agents.js`) dan di blog dihitung dari vault Obsidian oleh `tools/vault-graph.mjs`, yang juga menggambar graf di `public/images/blog/`. Jalankan ulang lalu perbarui angkanya bila vault berubah; jangan menulis angka kira-kira.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
npm run preview
```

## Mengubah isi

Semua teks ada di `src/data/`, tidak perlu menyentuh komponen. Terjemahan Inggrisnya ada di `src/i18n/` (lihat bagian Bahasa).

| File | Isi |
| --- | --- |
| `profile.js` | nama, peran, email, Instagram, biografi |
| `images.js` | URL gambar proyek dan karya (foto Anda di `public/images/akbar.jpg`) |
| `marquee.js` | kartu foto yang bergeser di hero |
| `academic.js`, `experience.js`, `awards.js`, `projects.js`, `stack.js` | konten tiap section |
| `research.js` | penelitian dosen (IoT air, raket). Yang `confidential: true` hanya tampil singkat |
| `details.js`, `proofs.js` | isi pop-up organisasi, asistensi, dan prestasi, serta gambar buktinya |
| `creative.js` | empat kategori (Cinematic, 3D, Motion, Story Telling): `list` = daftar karya dari Portfolio, `works` = cuplikan di galeri pop-up |
| `documents.js` | nama file CV dan Portfolio |
| `nav.js` | daftar id section (label menu ada di `i18n/ui.*.js`) |

Tautan sosial di `profile.js` dan `link` di `projects.js` yang kosong tidak ditampilkan. Tiap proyek punya `role`, `text` (ringkasan di kartu), `highlights`, dan `stackGroups` (teknologi per kelompok) yang tampil di pop-up, serta `links`. Proyek bisa punya `shots` (gambar atau video YouTube) yang tampil di pop-up saat gambar kartu diklik; tanpa `shots` hanya gambar sampulnya. Proyek dengan `hidden: true` (sekarang: raket bulu tangkis IMU) disimpan tetapi tidak ditampilkan; hapus barisnya untuk menampilkannya lagi.

## Bahasa (Indonesia dan Inggris)

Tombol **ID | EN** di navbar mengganti seluruh situs. Pilihannya diingat di browser pengunjung. Alamat `?lang=en` (atau `?lang=id`) membuka bahasa tertentu, berguna untuk tautan di CV atau LinkedIn. Tanpa pilihan, situs tampil dalam bahasa Indonesia.

Semua ada di `src/i18n/`:

| File | Isi |
| --- | --- |
| `ui.id.js`, `ui.en.js` | teks antarmuka (tombol, judul section, label, pesan galat). Kunci harus sama di keduanya |
| `en/*.js` | terjemahan Inggris untuk isi di `src/data/`, dipisah per topik |
| `content.js` | menggabungkan data Indonesia dengan terjemahannya |

Data Indonesia di `src/data/` tetap jadi sumber utama. Terjemahan hanya menimpa kolom teksnya, sedangkan gambar, URL, dan `id` tetap dari data asli. Karena itu **urutan dan jumlah butir harus sama** (mis. `highlights`, `shots`, `items` di `en/`). Jika Anda mengubah teks Indonesia, ubah juga padanannya di `en/`.

Kolom yang *kunci*-nya ikut diterjemahkan (`stackGroups`, `facts`) ditulis dengan `R({...})` supaya menggantikan seluruhnya. Untuk menambah teks UI baru: tambahkan kunci di kedua file `ui.*.js`, lalu pakai `const { t } = useLang()` dan `t('kunci')`.

PDF CV dan Portfolio tetap berbahasa Indonesia; teks di bagian dokumen versi Inggris mengatakannya.

## CV dan Portfolio

Simpan dua file PDF di `public/docs/` dengan nama persis:

- `CV-Muhamad-Akbar-Imron.pdf`
- `Portfolio-Muhamad-Akbar-Imron.pdf`

File CV dan Portfolio Anda sudah terpasang di folder itu. Tombol **Pratinjau** (pop-up dengan PDF) dan **Unduh PDF** di section "CV & Portfolio" otomatis aktif. Sebelum file ada, tombolnya nonaktif dan halaman memberi tahu file belum diunggah. Nama file bisa diganti di `src/data/documents.js`.

## Form kontak

Form mengirim `POST /api/contact`. Di server sendiri (hibareit.my.id) Caddy meneruskannya ke container `contact` (`server/contact-server.mjs` + `server/Dockerfile`), yang memakai handler `api/contact.js` (validasi, kolom jebakan bot, kirim lewat Gmail) dan membatasi 5 pesan per 10 menit per IP.

Kredensial ada di `/opt/stacks/portfolio/contact.env` (contoh: `contact.env.example`): `GMAIL_USER`, `GMAIL_APP_PASSWORD` (App Password Google, bukan kata sandi akun), dan opsional `CONTACT_TO`. Tanpa kredensial, atau bila pengiriman gagal, pengunjung otomatis mendapat tombol "Buka Gmail" dan tautan `mailto:` yang sudah terisi, jadi pesan tidak hilang. Alamat yang tampil di halaman diubah di `src/data/profile.js`.

## Karya kreatif: menambah video

Di `src/data/creative.js` ada empat kategori (Cinematic, 3D, Motion, Story Telling) berisi daftar karya dari Portfolio. Klik satu kategori di halaman untuk membuka pop-up. Di dalamnya ada tab untuk berpindah kategori dan daftar karya yang bisa diklik.

Untuk menampilkan videonya, isi `url` pada karya yang sesuai. Cukup tempel URL dari browser:

```js
{ title: 'After Movie Genbi Night 2026', url: 'https://www.instagram.com/reel/XXXXXXXX/' },
{ title: 'Head Explode VFX Short Video',  url: 'https://youtu.be/XXXXXXXXXXX' },
```

Yang didukung: YouTube (watch, youtu.be, shorts), Instagram (post, reel, tv), Google Drive (`/file/d/.../view`), Vimeo, dan TikTok. Konversi ke sematan ada di `src/lib/embed.js`. URL yang tidak dikenali (misalnya profil Instagram) ditampilkan sebagai tautan "Buka sumber" tanpa bingkai yang rusak. Karya tanpa `url` menampilkan gambar cuplikan dengan keterangan bahwa video belum ditambahkan.

**Thumbnail acak.** `covers` di tiap kategori adalah kumpulan gambar cuplikan. Thumbnail panel kategori, kartu marquee di hero, dan daftar karya diundi dari sana setiap halaman dimuat ulang (`src/data/covers.js`). Isi `thumb` pada satu karya untuk mengunci thumbnail-nya.

## Pop-up organisasi, asistensi, dan prestasi

Klik satu baris di section Organisasi & Asistensi atau Prestasi & Penghargaan untuk membuka penjelasan rinci. Isinya ada di `src/data/details.js` (kunci = `id` di `experience.js` dan `awards.js`): `facts`, `paragraphs`, `points`, dan `proofs` (galeri bukti).

Gambar bukti yang berlabel **CONTOH SEMENTARA** adalah pengganti (`src/data/proofs.js`, gambar di `public/images/placeholder/`). Untuk memasang yang asli, simpan foto atau pindaian di `public/images/`, lalu ganti `dummy('sertifikat', '...')` dengan `{ src: '/images/nama-file.jpg', title: '...' }`. Pop-up otomatis menyembunyikan catatan "contoh sementara" kalau tidak ada lagi gambar dummy.


## Karakter 3D

Karakter dibuat dari gambar Pixar Anda: latar dihapus, lalu dijadikan boneka 3D dengan relief kedalaman. Di belakangnya tidak ada lingkaran latar, supaya foto tetap terlihat. Animasinya berjalan di shader (`src/components/three/mascot/`):

- napas, ayunan badan, kepala berputar pelan, lengan yang menunjuk berayun di siku
- mata melirik ke arah yang berganti sendiri lalu kepala menyusul (tidak mengikuti kursor)
- berkedip acak, kadang dua kali
- hanya ada di section About. Ia bertumpuk di foto Anda (sudut kiri bawah), muncul dari balik panggung bentuk motion graphic (halo, busur berputar, cincin orbit, bentuk melayang) yang juga menutupi tepi potongan di bawahnya. Posisinya dibaca langsung dari kotak foto (`#about-photo`), jadi ikut bergeser bersama halaman

Aset (`public/mascot/akbar.webp` dan `akbar-depth.png`) dibuat ulang dengan:

```bash
pip install rembg onnxruntime scipy opencv-python-headless pillow
python tools/make-mascot.py gambar.png --crop 440 20 1210 928
```

Jika Anda memakai gambar lain, titik mata, leher, dan siku di `shader.js` perlu diukur ulang.

## Alur animasi halaman pertama

1. Hero bergerak sampai bagian bawahnya menyentuh dasar layar, lalu terpin.
2. Seketika itu juga section About naik menutupinya (tanpa jeda).
3. Karakter 3D hanya ada di section About (`journey.js`). Ia muncul dari balik panggung bentuk (`mascot/Shapes.jsx`) saat bagian bawah foto terlihat. Kanvasnya baru dipasang menjelang itu, jadi hero tidak membebani GPU.

## Sistem motion

Karakter "Premium": satu kurva masuk `cubic-bezier(0.05, 0.7, 0.1, 1)`, tiga durasi (0.2 / 0.55 / 1 detik), satu pola masuk (naik + fade), jeda stagger 60 ms. Semua ada di `src/lib/motion.js`.

Pengguna dengan `prefers-reduced-motion` mendapat halaman tanpa gerak: marquee jadi baris yang bisa digulir manual, karakter 3D tidak ditampilkan, dan animasi scroll dimatikan.
