# Portofolio Muhamad Akbar Imron

React 19, Vite, dan Tailwind v4. Gerak dibuat dengan `motion`, laut di pembuka dengan `three` lewat `@react-three/fiber`, sisanya digambar sendiri di canvas 2D. Satu backend kecil untuk form kontak dan kalender GitHub (`server/`).

## Halaman

| Alamat | Isi |
| --- | --- |
| `/` | Pelayaran Aragonica, tumpukan proyek, Tentang, Kesukaan (Obsidian, agen AI, IoT), GitHub, HKI dan prestasi, cuplikan kalistenik, pintu ke halaman lain, Stack, CV, Kontak |
| `/karya` | Karya kreatif per jenis: video sinematik, 3D, motion graphic, desain grafis |
| `/kuliah` | Akademik, organisasi dan asistensi, prestasi, penelitian dosen |
| `/kalistenik` | Jadwal latihan, target gerakan, dan IBAF UPI |
| `/blog`, `/blog/<id>` | Tulisan singkat tentang alat yang dipakai. Isi di `src/data/blog.js`, Inggris di `src/i18n/en/blog.js` |

Router-nya kecil dan tanpa library (`src/lib/router.js`). Caddy menjawab alamat apa pun dengan `index.html`, jadi `/karya` bisa dibuka langsung atau dibagikan. Halaman selain beranda diunduh saat dibuka (`src/App.jsx`), dan three.js hanya ikut di potongan `Stage`. Menu ada di `src/data/nav.js`.

## Arah desain

Editorial yang terang dan banyak gerak: krem, tinta, putih, dan satu aksen ember. Token warnanya di `src/index.css`. Benang merahnya garis tebal ember yang berubah peran di tiap bagian (palang pull-up, tali foto, garis waktu, tepi footer). Huruf Outfit menebal saat judul masuk layar, seperti beban yang ditambah.

Gerak masuk ada di `src/lib/motion.js`: satu kurva, tiga durasi, dan pola yang dipilih menurut bendanya (`lift` untuk teks, `swing` untuk yang tergantung, `slide` untuk pelat, `wipe` dan `drop` untuk gambar). Yang mengikuti scroll memakai `useScrollFrame` dan `useCanvas`. Pengguna dengan `prefers-reduced-motion` mendapat halaman yang sama tanpa gerakan itu.

| Bagian | Berkas |
| --- | --- |
| Laut, kapal, kampung, terumbu, konsol | `src/sections/Voyage.jsx`, `src/components/voyage/` |
| Tumpukan proyek | `src/sections/ProjectDeck.jsx` |
| Graf vault, rel agen AI, papan ESP32 | `src/sections/Likes.jsx`, `src/components/likes/` |
| Kalender kontribusi jadi jalur lari | `src/sections/Github.jsx`, `src/components/github/` |
| Surat HKI dan dinding prestasi | `src/sections/Records.jsx`, `src/components/hki/` |
| Orang di palang (kalistenik, kontak) | `src/components/gym/`, digambar oleh `src/lib/solid.js` |

`src/lib/solid.js` adalah mesin 3D kecil di atas canvas 2D: kamera, sisi balok, dan urutan gambar. Dipakai di kalender, halaman kalistenik, dan blog supaya three.js tidak perlu ikut ke sana.

## Video opening

Saat pengunjung pertama kali membuka beranda, film 45 detik di `public/intro/` diputar layar penuh (`src/components/IntroVideo.jsx`). Mulainya tanpa suara karena browser memblokir suara yang tidak diminta. Tombol **Nyalakan suara** mengulangnya dari ketukan pertama, tombol **Lewati** dan Escape menutupnya. Diputar sekali per sesi browser (`sessionStorage`, kunci `intro-seen`) dan bisa diputar lagi dari footer. Pengunjung dengan `prefers-reduced-motion` langsung masuk ke situs.

Filmnya dibuat dari kode di `tools/film/`, memakai gambar, model, data, dan potongan video proyek yang sama dengan situsnya. Tiap adegan adalah fungsi dari detik film, jadi hasil rendernya selalu sama. Satu perintah mengerjakan semuanya: suara, gambar, versi web, dan versi HD.

```bash
bash tools/film/render.sh          # seluruh film, hasilnya langsung masuk ke public/intro/
bash tools/film/render.sh 26 31    # cuma detik 26 sampai 31, untuk melihat satu bagian
```

Bahannya ada di luar repo, di `~/projects/Portofolio-film/` (bisa diganti lewat variabel `WORK`): `clips/` potongan video proyek, `frames/` adegan 3D yang sudah jadi gambar, `audio/` lagu dan efek suara, `env.sh` letak ffmpeg dan Chromium. Adegan 3D hanya perlu dibuat ulang kalau laut atau dinding proyeknya diubah:

```bash
npm run dev -- --port 5199
node tools/film/render.mjs strip sea 225 480 6  # laut (three.js)
node tools/film/render.mjs strip wall 480 660 6 # dinding proyek
```

Musiknya "The Great" dari Broke For Free (CC BY 3.0), dipotong jadi 45 detik. Lagunya tepat 120 ketukan per menit, jadi satu ketukan sama dengan 15 frame. Kredit ini wajib tampil dan sudah ada di footer (`src/data/credits.js`).

## Cuplikan video

Karya video di `/karya` dan huruf besar di beranda bergerak memakai cuplikan 3 sampai 8 detik tanpa suara di `public/images/clips/`, dibuat oleh `tools/film/loops.sh` dari potongan video yang sama. Cuplikan baru diunduh saat karyanya ada di tengah layar, dan hanya itu yang diputar. Pengunjung dengan `prefers-reduced-motion` atau mode hemat data melihat gambar diam. Menambah cuplikan: taruh potongannya di `clips/`, tambah satu baris `loop`, lalu isi `clip` di `src/data/creative.js`.

## Gambar preview tautan

Saat alamat situs dibagikan di WhatsApp atau LinkedIn, yang muncul adalah `public/images/og.jpg` (1200 x 630) lewat tag `og:` di `index.html`. Kalau gambarnya diganti, pakai nama berkas baru, karena aplikasi chat menyimpan gambar lama berdasarkan alamatnya.

## Kalender GitHub

`GET /api/github` (`server/github.mjs`) membaca kalender dari halaman publik GitHub tanpa token, paling sering sekali sejam. Kalau tidak terjangkau, situs memakai salinan di `src/data/github.json` beserta tanggalnya. Repo yang ditampilkan mengikuti yang disematkan di profil, isinya di `src/data/repos.js`.

## Bentuk graf vault

Titik dan garis di bagian Obsidian (`src/data/vault3d.json`) dihitung dari vault oleh `tools/vault-graph.mjs`, jadi bentuknya mengikuti catatan yang sebenarnya. Jalankan ulang bila vault berubah banyak.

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
| `images.js` | semua gambar, dipanggil dengan namanya (`images['nama']`) |
| `projects.js` | proyek di beranda, urutannya sama dengan urutan di tumpukan |
| `likes.js`, `agents.js` | Obsidian, agen AI, server MCP, sensor IoT |
| `gym.js` | jadwal, target gerakan, dan IBAF |
| `hki.js` | surat pencatatan ciptaan dan dinding prestasi |
| `repos.js` | repo yang disematkan di GitHub |
| `academic.js`, `experience.js`, `awards.js`, `stack.js` | halaman kuliah dan daftar stack |
| `research.js` | penelitian dosen. Yang `confidential: true` hanya tampil singkat |
| `details.js` | isi pop-up organisasi, asistensi, dan prestasi, serta gambar buktinya |
| `creative.js` | empat kategori karya di `/karya` |
| `credits.js` | karya orang lain yang dipakai di situs ini, tampil di footer |
| `documents.js` | nama file CV dan Portfolio |

Tautan sosial di `profile.js` dan `links` di `projects.js` yang kosong tidak ditampilkan. Tiap proyek punya `role`, `text`, `highlights`, dan `stackGroups` yang tampil di pop-up. `shots` (gambar atau video YouTube) menjadi galerinya; tanpa `shots` hanya gambar sampul yang tampil. Proyek dengan `hidden: true` disimpan tetapi tidak ditampilkan.

Surat HKI di `public/images/porto/hki-reclaim.webp` sudah ditutup di bagian alamat, tanda tangan, dan kode QR. Jangan mengunggah PDF aslinya ke repo ini.

## Bahasa (Indonesia dan Inggris)

Tombol **ID | EN** di navbar mengganti seluruh situs. Pilihannya diingat di browser pengunjung. Alamat `?lang=en` (atau `?lang=id`) membuka bahasa tertentu, berguna untuk tautan di CV atau LinkedIn. Tanpa pilihan, situs tampil dalam bahasa Indonesia.

Semua ada di `src/i18n/`:

| File | Isi |
| --- | --- |
| `ui.id.js`, `ui.en.js` | teks antarmuka (tombol, judul section, label, pesan galat). Kunci harus sama di keduanya |
| `en/*.js` | terjemahan Inggris untuk isi di `src/data/`, dipisah per topik |
| `content.js` | menggabungkan data Indonesia dengan terjemahannya |

Data Indonesia di `src/data/` tetap jadi sumber utama. Terjemahan hanya menimpa kolom teksnya, sedangkan gambar, URL, dan `id` tetap dari data asli. Karena itu **urutan dan jumlah butir harus sama** (mis. `highlights`, `shots`, `items` di `en/`). Jika teks Indonesia berubah, ubah juga padanannya di `en/`.

Kolom yang kuncinya ikut diterjemahkan (`stackGroups`, `facts`) ditulis dengan `R({...})` supaya menggantikan seluruhnya. Untuk menambah teks UI baru: tambahkan kunci di kedua file `ui.*.js`, lalu pakai `const { t } = useLang()` dan `t('kunci')`.

PDF CV dan Portfolio tetap berbahasa Indonesia; teks di bagian dokumen versi Inggris mengatakannya.

## CV dan Portfolio

Dua PDF ada di `public/docs/` dengan nama persis `CV-Muhamad-Akbar-Imron.pdf` dan `Portfolio-Muhamad-Akbar-Imron.pdf` (namanya bisa diganti di `src/data/documents.js`). PDF-nya dibuat oleh `tools/build-pdfs.mjs`. Kalau file tidak ada, tombolnya nonaktif dan halaman mengatakannya.

## Form kontak

Form mengirim `POST /api/contact`. Di server sendiri (hibareit.my.id) Caddy meneruskannya ke container `contact` (`server/contact-server.mjs` dan `server/Dockerfile`), yang memakai handler `api/contact.js` (validasi, kolom jebakan bot, kirim lewat Gmail) dan membatasi 5 pesan per 10 menit per IP.

Kredensial ada di `/opt/stacks/portfolio/contact.env` (contoh: `contact.env.example`): `GMAIL_USER`, `GMAIL_APP_PASSWORD` (App Password Google, bukan kata sandi akun), dan opsional `CONTACT_TO`. Tanpa kredensial, atau bila pengiriman gagal, pengunjung otomatis mendapat tombol "Buka Gmail" dan tautan `mailto:` yang sudah terisi, jadi pesan tidak hilang. Alamat yang tampil di halaman diubah di `src/data/profile.js`.

## Karya kreatif: menambah video

Di `src/data/creative.js` ada empat kategori berisi daftar karya. Untuk menampilkan videonya, isi `url` pada karya yang sesuai. Cukup tempel URL dari browser:

```js
{ title: 'After Movie Genbi Night 2026', url: 'https://www.instagram.com/reel/XXXXXXXX/' },
{ title: 'Head Explode VFX Short Video',  url: 'https://youtu.be/XXXXXXXXXXX' },
```

Yang didukung: YouTube (watch, youtu.be, shorts), Instagram (post, reel, tv), Google Drive (`/file/d/.../view`), Vimeo, TikTok, dan file video di `public/` (posternya `<nama>-poster.webp`). Konversi ke sematan ada di `src/lib/embed.js`. URL yang tidak dikenali ditampilkan sebagai tautan "Buka sumber". Karya tanpa `url` menampilkan gambar cuplikan dengan keterangan bahwa video belum ditambahkan. Isi `thumb` untuk memilih gambarnya.
