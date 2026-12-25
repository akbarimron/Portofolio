// Generates:
//   1. public/docs/CV-Muhamad-Akbar-Imron.pdf         (Clean, ATS-friendly 1-page A4 CV — zero AI slop)
//   2. public/docs/Portfolio-Muhamad-Akbar-Imron.pdf  (Redesigned 8-page landscape editorial Portfolio based on the entire website)
// Run with Playwright + Chromium headless.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('/home/hibareit/.cache/pw/node_modules/playwright-core')

const ROOT = '/home/hibareit/projects/Portofolio'
const SCRATCH = '/home/hibareit/.gemini/antigravity/brain/3375ffae-0fa4-4cf3-8b1c-e06eb3aba868/scratch'
const FFMPEG = '/home/hibareit/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffmpeg'
const IMG_CACHE = '/tmp/porto-pdf-jpg-cache'
fs.mkdirSync(SCRATCH, { recursive: true })
fs.mkdirSync(IMG_CACHE, { recursive: true })

// Convert local image to compact JPEG data URI (Chromium embeds JPEG verbatim as DCTDecode -> small fast PDFs)
function imgUri(relOrAbs, maxW = 1100) {
  const full = relOrAbs.startsWith('/home/') ? relOrAbs : path.join(ROOT, 'public', relOrAbs.replace(/^\//, ''))
  const hash = crypto.createHash('md5').update(`${full}:${maxW}:${fs.statSync(full).mtimeMs}`).digest('hex').slice(0, 12)
  const cached = path.join(IMG_CACHE, `${hash}.jpg`)
  if (!fs.existsSync(cached)) {
    execFileSync(FFMPEG, [
      '-y', '-i', full,
      '-vf', `scale='min(${maxW},iw)':-2`,
      '-frames:v', '1', '-q:v', '5',
      cached,
    ], { stdio: 'ignore' })
  }
  const b64 = fs.readFileSync(cached).toString('base64')
  return `data:image/jpeg;base64,${b64}`
}

// Local Outfit variable font (woff2) as data URI for consistent offline rendering
const outfitWoff2 = fs.readFileSync(
  path.join(ROOT, 'node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2'),
).toString('base64')

const FONT_FACE = `
@font-face {
  font-family: 'Outfit';
  src: url('data:font/woff2;base64,${outfitWoff2}') format('woff2');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
`

// ============================================================================
// 1. PROFESSIONAL CLEAN 1-PAGE CV (A4 Portrait)
// ============================================================================
const cvHtml = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>CV — Muhamad Akbar Imron</title>
<style>
  ${FONT_FACE}
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 210mm;
    height: 297mm;
    background: #ffffff;
    color: #16181d;
    font-family: 'Outfit', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    font-size: 8.4pt;
    line-height: 1.36;
    padding: 10.5mm 13.5mm 10mm;
    overflow: hidden;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  a { color: #16181d; text-decoration: none; }

  /* Header */
  .header {
    display: flex;
    align-items: flex-start;
    gap: 13px;
    padding-bottom: 8px;
    border-bottom: 1.5pt solid #16181d;
  }
  .photo {
    width: 21mm;
    height: 26mm;
    object-fit: cover;
    object-position: 50% 18%;
    border-radius: 2px;
    border: 0.5pt solid #d4d4d8;
    flex-shrink: 0;
  }
  .head-main { flex: 1; }
  .name {
    font-size: 17.5pt;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.06;
    color: #111317;
  }
  .role {
    margin-top: 2px;
    font-size: 9pt;
    font-weight: 500;
    color: #3f4450;
  }
  .contact {
    margin-top: 3px;
    font-size: 7.9pt;
    color: #4b5563;
    display: flex;
    flex-wrap: wrap;
    gap: 2px 8px;
  }
  .contact a { color: #27272a; border-bottom: 0.5pt solid #cbd5e1; }
  .summary {
    margin-top: 5px;
    font-size: 8.2pt;
    color: #27272a;
    line-height: 1.37;
    text-align: justify;
  }

  /* Sections */
  section { margin-top: 7.5px; }
  h2 {
    font-size: 8.6pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #111317;
    border-bottom: 0.75pt solid #cbd5e1;
    padding-bottom: 2px;
    margin-bottom: 4.5px;
  }

  .item { margin-bottom: 5px; }
  .item:last-child { margin-bottom: 0; }
  .row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 10px;
  }
  .title { font-weight: 600; font-size: 8.7pt; color: #111317; }
  .org { font-weight: 400; color: #3f4450; }
  .date {
    font-size: 7.8pt;
    font-weight: 500;
    color: #52525b;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .sub {
    font-size: 8pt;
    color: #4b5563;
    font-style: italic;
    margin-top: 0.5px;
  }
  ul {
    margin-top: 2px;
    padding-left: 12px;
  }
  li {
    margin-bottom: 1.5px;
    font-size: 8.15pt;
    color: #1f2937;
    line-height: 1.34;
  }
  li:last-child { margin-bottom: 0; }
  strong { font-weight: 600; color: #111317; }

  .two-col {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 13px;
  }
  .compact-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .compact-list li {
    margin-bottom: 2.8px;
    font-size: 8.05pt;
    line-height: 1.32;
  }
  .skills-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 2.5px;
    font-size: 8.1pt;
  }
  .skill-line strong { color: #111317; }
</style>
</head>
<body>
  <header class="header">
    <img class="photo" src="${imgUri(path.join(SCRATCH, 'akbar-cv-headshot.jpg'), 520)}" alt="Muhamad Akbar Imron" />
    <div class="head-main">
      <div class="name">MUHAMAD AKBAR IMRON</div>
      <div class="role">Web &amp; Software Developer · Motion Designer · 3D &amp; Interactive Media</div>
      <div class="contact">
        <span>Bandung, Indonesia</span>
        <span>·</span>
        <a href="mailto:akbarimrons@gmail.com">akbarimrons@gmail.com</a>
        <span>·</span>
        <a href="https://hibareit.my.id">hibareit.my.id</a>
        <span>·</span>
        <a href="https://www.linkedin.com/in/muhamad-akbar-imron-31196131a/">linkedin.com/in/muhamad-akbar-imron</a>
        <span>·</span>
        <a href="https://github.com/akbarimron">github.com/akbarimron</a>
      </div>
      <p class="summary">
        Mahasiswa S1 Pendidikan Ilmu Komputer Universitas Pendidikan Indonesia (IPK 3,96/4,00) dengan fokus pada pengembangan website &amp; perangkat lunak, simulasi 3D interaktif, desain UI/UX, motion graphic, dan penerapan kecerdasan buatan. Berpengalaman membangun sistem produksi kampus, prototipe IoT bersama dosen, serta meraih juara tingkat nasional dan internasional.
      </p>
    </div>
  </header>

  <section>
    <h2>Pendidikan</h2>
    <div class="item">
      <div class="row">
        <div class="title">Universitas Pendidikan Indonesia (UPI) <span class="org">— Bandung</span></div>
        <div class="date">Agu 2024 – Sekarang (Est. 2028)</div>
      </div>
      <div class="row">
        <div class="sub">S1 Pendidikan Ilmu Komputer, FPMIPA · Penerima Beasiswa Bank Indonesia (GenBI)</div>
        <div class="date" style="color:#111317;font-weight:600;">IPK 3,96 / 4,00</div>
      </div>
      <ul>
        <li>Mata kuliah inti: Algoritma &amp; Pemrograman, Struktur Data, Basis Data, Sistem Operasi, Jaringan Komputer, Rekayasa Perangkat Lunak, Interaksi Manusia &amp; Komputer.</li>
      </ul>
    </div>
  </section>

  <section>
    <h2>Pengalaman Kerja, Riset &amp; Asistensi</h2>

    <div class="item">
      <div class="row">
        <div class="title">Backend Programmer (Magang) <span class="org">— DPPM Universitas Pendidikan Indonesia</span></div>
        <div class="date">Mei 2026 – Sekarang</div>
      </div>
      <ul>
        <li>Merancang logika backend, REST API, dan struktur basis data PostgreSQL pada <strong>Sistem Informasi Litabmas UPI</strong> (litabmas.upi.edu) untuk alur pengajuan proposal, penilaian reviewer, pelaporan kemajuan, hingga luaran penelitian.</li>
        <li>Turut mengembangkan <strong>Website Resmi DPPM UPI</strong> (dppm.upi.edu) mencakup direktori grup riset, pusat unduhan dokumen resmi, dan antarmuka dwibahasa yang digunakan aktif oleh dosen se-UPI.</li>
      </ul>
    </div>

    <div class="item">
      <div class="row">
        <div class="title">Asisten Praktikum &amp; Asisten Kuliah <span class="org">— FPMIPA Universitas Pendidikan Indonesia</span></div>
        <div class="date">2025 – Sekarang</div>
      </div>
      <ul>
        <li><strong>Struktur Data &amp; Basis Data:</strong> Membimbing 70+ mahasiswa dalam pointer dan alokasi memori dinamis (C/C++), struktur Tree &amp; Graph, analisis kompleksitas Big-O, normalisasi relasional, serta optimasi query SQL.</li>
        <li><strong>Matematika Informatika &amp; Kalkulus:</strong> Mendampingi pembelajaran aljabar boolean, logika proposisi, teori graf, dan kalkulus diferensial.</li>
      </ul>
    </div>

    <div class="item">
      <div class="row">
        <div class="title">Anggota Tim Peneliti &amp; Asisten Peneliti <span class="org">— FPMIPA UPI &amp; inkART Research Group</span></div>
        <div class="date">2025 – 2026</div>
      </div>
      <ul>
        <li>Mengembangkan prototipe <strong>IoT Smart Water Filtration System</strong> berbasis ESP32 (pemantauan 6 parameter kualitas air secara real-time), berpartisipasi dalam riset <strong>Smart Badminton Racket</strong>, serta membuat aset karakter 2D untuk media pembelajaran <strong>inkART</strong>.</li>
      </ul>
    </div>
  </section>

  <section>
    <h2>Proyek Pilihan</h2>
    <ul class="compact-list">
      <li><strong>SpeakPrep</strong> (Next.js 16, React 19, Gemini Live API, Firebase) — Studio latihan bicara bahasa Inggris real-time dua arah dengan evaluasi multimodal IELTS Band 1.0–9.0 (<a href="https://speakprep.hibareit.my.id">speakprep.hibareit.my.id</a>).</li>
      <li><strong>ARAGONICA EXPEDITION</strong> (Unity, C#, ESP32, Three.js) — Game edukasi kimia maritim 3D dengan kontroler fisik nirkabel ESP-NOW dan situs pameran interaktif 3D (<a href="https://aragonica.hibareit.my.id">aragonica.hibareit.my.id</a>).</li>
      <li><strong>PenaGuru</strong> (React Native Expo, TypeScript, Supabase, Gemini AI) — Aplikasi Android &amp; web ruang kerja guru SMA/SMK untuk jurnal kelas luring, penyusunan rapor, dan asisten strategi mengajar.</li>
      <li><strong>PALTA67 &amp; Game Edukasi Lainnya</strong> (Unity 6, Godot 4, C#) — Simulasi edukasi anti-judi daring (<em>PALTA67</em>), RPG algoritma pencarian &amp; pengurutan (<em>Grimoire's Aegis</em>), <em>Lost in MultiverseRPG</em>, dan <em>Room404</em>.</li>
      <li><strong>Home Server Pribadi</strong> (Proxmox VE, Ubuntu Server, Docker, Caddy, Cloudflare Tunnel) — Pengelolaan self-hosting 24/7 untuk portofolio, aplikasi web, dan layanan pribadi.</li>
    </ul>
  </section>

  <div class="two-col">
    <section>
      <h2>Pengalaman Organisasi</h2>
      <ul class="compact-list">
        <li><strong>Generasi Baru Indonesia (GenBI)</strong> · 2026 – Sekarang<br /><span style="color:#4b5563;">Penerima Beasiswa Bank Indonesia; edukasi literasi finansial &amp; pengabdian sosial.</span></li>
        <li><strong>Wakil Ketua Umum — UKM IBAF UPI</strong> · Jun 2025 – Jun 2026<br /><span style="color:#4b5563;">Mengkoordinasikan program kerja organisasi kebugaran (GYMUPI) di lingkungan UPI.</span></li>
        <li><strong>Divisi Kominfo &amp; Mentor — Asrama UPI</strong> · 2024 – 2026<br /><span style="color:#4b5563;">Publikasi, produksi video/aftermovie, serta pendampingan akademik mahasiswa baru.</span></li>
        <li><strong>Badan Aspirasi — DPM KEMAKOM UPI</strong> · Jan 2025 – Jan 2026<br /><span style="color:#4b5563;">Fungsi legislasi, pengawasan BEM, dan penyaluran aspirasi mahasiswa Ilmu Komputer.</span></li>
      </ul>
    </section>

    <section>
      <h2>Prestasi &amp; Penghargaan</h2>
      <ul class="compact-list">
        <li><strong>Beasiswa Bank Indonesia (GenBI)</strong> · Aktif<br /><span style="color:#4b5563;">Seleksi prestasi akademik, esai ekonomi digital, dan kepemimpinan.</span></li>
        <li><strong>Juara 1 Learning Innovation — IMPACT 2026</strong> · Internasional<br /><span style="color:#4b5563;">Kompetisi inovasi pembelajaran maritim (UMRAH) lewat game &amp; IoT gamepad.</span></li>
        <li><strong>Juara 2 &amp; Pendanaan PKM-VGK AMLI 2026</strong> · Nasional<br /><span style="color:#4b5563;">Video Gagasan Konstruktif "RECLAIM" (pemulihan lahan pascatambang).</span></li>
        <li><strong>Medali Perunggu PKM-GFT AMLI 2025</strong> · Nasional</li>
        <li><strong>Juara Harapan 1 DIMASTI AMLI 2025</strong> · Nasional (STEM Storytelling)</li>
        <li><strong>Pendanaan Rise Up Fest 2026</strong> (KulitYea) · <strong>Finalis LIDM UPI 2025</strong></li>
      </ul>
    </section>
  </div>

  <section>
    <h2>Keterampilan Teknis</h2>
    <div class="skills-grid">
      <div class="skill-line"><strong>Software &amp; Web:</strong> React.js, Next.js, React Native (Expo), TypeScript, JavaScript, Node.js, Python, C/C++, C# (Unity), PostgreSQL, MySQL, Firebase, Supabase, REST API, Tailwind CSS, Docker, Git/GitHub.</div>
      <div class="skill-line"><strong>Kreatif, 3D &amp; Multimedia:</strong> Blender (Cycles &amp; EEVEE), Three.js, Unity URP, Godot 4, After Effects, Premiere Pro, DaVinci Resolve, Adobe Illustrator, Photoshop, Figma, Sound Design &amp; Color Grading.</div>
      <div class="skill-line"><strong>AI &amp; Produktivitas:</strong> Gemini Live API, AI Agent Workflows (Claude Code, Antigravity), Model Context Protocol (MCP), Self-Hosting &amp; Linux Server Administration.</div>
    </div>
  </section>
</body>
</html>`

// ============================================================================
// 2. REDESIGNED EDITORIAL PORTFOLIO PDF (8 Landscape A4 Pages matching hibareit.my.id)
// ============================================================================
const aragonicaHeroImg = fs.existsSync(path.join(SCRATCH, 'aragonica-hero.png'))
  ? imgUri(path.join(SCRATCH, 'aragonica-hero.png'))
  : imgUri('/images/porto/aragonica-web-hero.webp')
const aragonicaAnatomyImg = fs.existsSync(path.join(SCRATCH, 'aragonica-anatomy.png'))
  ? imgUri(path.join(SCRATCH, 'aragonica-anatomy.png'))
  : imgUri('/images/porto/aragonica-web-anatomy.webp')

const portfolioHtml = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>Portfolio — Muhamad Akbar Imron</title>
<style>
  ${FONT_FACE}
  @page { size: A4 landscape; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --canvas: #fbf9f5;
    --ice: #f4efe7;
    --surface: #ffffff;
    --elev: #fff1e8;
    --mist: #e7dfd3;
    --ink: #1b1611;
    --ink-deep: #120e0a;
    --paper: #fffaf3;
    --royal: #d23c07;
    --sky: #c2185b;
    --body: #5a5147;
    --hint: #776c61;
  }
  body {
    background: var(--canvas);
    color: var(--ink);
    font-family: 'Outfit', system-ui, -apple-system, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  a { color: inherit; text-decoration: none; }

  .page {
    width: 297mm;
    height: 210mm;
    padding: 13mm 16mm 11mm;
    background: var(--canvas);
    position: relative;
    overflow: hidden;
    page-break-after: always;
    display: flex;
    flex-direction: column;
  }
  .page:last-child { page-break-after: auto; }

  /* Running header & footer */
  .topbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 7px;
    border-bottom: 1px solid var(--mist);
    font-size: 8.5pt;
    color: var(--hint);
    flex-shrink: 0;
  }
  .topbar strong { color: var(--ink); font-weight: 600; }
  .topbar .tag { color: var(--royal); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; font-size: 7.8pt; }

  .foot {
    margin-top: auto;
    padding-top: 6px;
    border-top: 1px solid var(--mist);
    display: flex;
    justify-content: space-between;
    font-size: 7.8pt;
    color: var(--hint);
    flex-shrink: 0;
  }

  .sec-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin: 9px 0 11px;
    gap: 16px;
  }
  .sec-head h1 {
    font-size: 22pt;
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.05;
    color: var(--ink);
  }
  .sec-head p {
    font-size: 9pt;
    color: var(--body);
    max-width: 115mm;
    text-align: right;
    line-height: 1.38;
  }

  .pill {
    display: inline-block;
    font-size: 7.2pt;
    font-weight: 500;
    padding: 2px 6.5px;
    border-radius: 5px;
    background: var(--ice);
    color: var(--ink);
    border: 0.5px solid var(--mist);
  }
  .pill.hot { background: var(--elev); color: var(--royal); border-color: rgba(210,60,7,0.25); }
  .pills { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 5px; }

  /* Page 1: Cover */
  .cover {
    background: var(--canvas);
    padding: 15mm 18mm 13mm;
    justify-content: space-between;
  }
  .cover-grid {
    display: grid;
    grid-template-columns: 1.35fr 0.85fr;
    gap: 16mm;
    align-items: center;
    flex: 1;
    margin: 6mm 0;
  }
  .cover-eyebrow {
    font-size: 9pt;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--royal);
    margin-bottom: 10px;
  }
  .cover-name {
    font-size: 46pt;
    font-weight: 700;
    line-height: 0.94;
    letter-spacing: -0.04em;
    color: var(--ink);
  }
  .cover-name span { color: var(--royal); }
  .cover-quote {
    margin-top: 14px;
    font-size: 13pt;
    font-weight: 500;
    color: var(--ink);
  }
  .cover-desc {
    margin-top: 8px;
    font-size: 9.8pt;
    color: var(--body);
    line-height: 1.5;
    max-width: 140mm;
  }
  .cover-stats {
    margin-top: 18px;
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    border-top: 1px solid var(--mist);
    padding-top: 12px;
  }
  .stat-n { font-size: 22pt; font-weight: 700; color: var(--ink); line-height: 1; }
  .stat-n.accent { color: var(--royal); }
  .stat-l { font-size: 7.8pt; color: var(--body); margin-top: 3px; line-height: 1.25; }

  .cover-photo-wrap {
    position: relative;
    height: 132mm;
    border-radius: 16px;
    overflow: hidden;
    border: 1px solid var(--mist);
    background: var(--ice);
  }
  .cover-photo-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 25%;
  }
  .cover-photo-cap {
    position: absolute;
    left: 10px; right: 10px; bottom: 10px;
    background: rgba(18, 14, 10, 0.84);
    color: var(--paper);
    padding: 8px 11px;
    border-radius: 10px;
    font-size: 8.2pt;
    line-height: 1.35;
  }
  .cover-links {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.8pt;
    color: var(--body);
    border-top: 1px solid var(--mist);
    padding-top: 9px;
  }
  .cover-links a { color: var(--ink); font-weight: 500; }
  .cover-links .dot { color: var(--royal); margin: 0 7px; }

  /* Cards */
  .card {
    background: var(--surface);
    border: 1px solid var(--mist);
    border-radius: 12px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .card-img {
    width: 100%;
    aspect-ratio: 16 / 9.4;
    object-fit: cover;
    background: var(--ink-deep);
    display: block;
  }
  .card-body {
    padding: 9px 11px 10px;
    display: flex;
    flex-direction: column;
    flex: 1;
  }
  .card-meta { font-size: 7.4pt; font-weight: 600; color: var(--royal); text-transform: uppercase; letter-spacing: 0.04em; }
  .card-title { font-size: 11.5pt; font-weight: 700; color: var(--ink); margin-top: 2px; line-height: 1.18; }
  .card-text { font-size: 8.1pt; color: var(--body); margin-top: 4px; line-height: 1.38; }
  .card-bullets { margin-top: 5px; padding-left: 12px; font-size: 7.7pt; color: var(--ink); line-height: 1.34; }
  .card-bullets li { margin-bottom: 2px; }
  .card-link { margin-top: auto; padding-top: 6px; font-size: 7.6pt; font-weight: 600; color: var(--royal); }

  /* Grids */
  .g3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; flex: 1; min-height: 0; }
  .g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; flex: 1; min-height: 0; }
  .g-about { display: grid; grid-template-columns: 1fr 1.15fr; gap: 14px; flex: 1; min-height: 0; }

  .panel {
    background: var(--surface);
    border: 1px solid var(--mist);
    border-radius: 12px;
    padding: 11px 13px;
  }
  .panel.elev { background: var(--elev); border-color: rgba(210,60,7,0.28); }
  .panel h3 { font-size: 10.5pt; font-weight: 700; color: var(--ink); margin-bottom: 6px; }
  .panel h4 { font-size: 7.8pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.07em; color: var(--royal); margin-bottom: 5px; }

  /* Creative grids */
  .media-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 9px;
  }
  .media-tile {
    background: var(--surface);
    border: 1px solid var(--mist);
    border-radius: 10px;
    overflow: hidden;
  }
  .media-tile img {
    width: 100%;
    aspect-ratio: 16 / 10;
    object-fit: cover;
    display: block;
    background: var(--ink-deep);
  }
  .media-tile .cap {
    padding: 5px 8px 6px;
    font-size: 7.5pt;
    line-height: 1.25;
  }
  .media-tile .cap b { display: block; color: var(--ink); font-weight: 600; }
  .media-tile .cap span { color: var(--hint); font-size: 7pt; }

  .design-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    grid-template-rows: 1fr 1fr;
    gap: 10px;
    flex: 1;
    min-height: 0;
  }
  .design-tile {
    background: var(--surface);
    border: 1px solid var(--mist);
    border-radius: 10px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .design-tile .frame {
    flex: 1;
    min-height: 0;
    background: var(--ice);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  .design-tile img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .design-tile.contain img { object-fit: contain; padding: 4px; }
  .design-tile .cap {
    padding: 6px 8px;
    border-top: 1px solid var(--mist);
    font-size: 7.7pt;
    font-weight: 600;
    color: var(--ink);
  }
  .design-tile .cap span { display: block; font-weight: 400; font-size: 7pt; color: var(--hint); }

  /* Game grid */
  .game-grid {
    display: grid;
    grid-template-columns: 1.25fr 1fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: 10px;
    flex: 1;
    min-height: 0;
  }
  .game-feat { grid-row: span 2; }
  .game-feat .card-img { aspect-ratio: 16 / 10; }
  .game-small .card-img { aspect-ratio: 16 / 7.8; }

  /* Lists */
  .mini-list { list-style: none; }
  .mini-list li {
    padding: 4px 0;
    border-bottom: 1px solid var(--mist);
    font-size: 7.9pt;
    line-height: 1.32;
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .mini-list li:last-child { border-bottom: 0; }
  .mini-list .yr { color: var(--royal); font-weight: 700; min-width: 34px; }
</style>
</head>
<body>

  <!-- ==================== PAGE 1: COVER ==================== -->
  <section class="page cover">
    <div class="topbar">
      <strong>MUHAMAD AKBAR IMRON</strong>
      <span class="tag">Portfolio · 2026</span>
    </div>

    <div class="cover-grid">
      <div>
        <div class="cover-eyebrow">Web · Software · Game · 3D · Motion</div>
        <div class="cover-name">Akbar<br /><span>Imron</span></div>
        <div class="cover-quote">Engineering with logic, designing with soul.</div>
        <p class="cover-desc">
          Mahasiswa Pendidikan Ilmu Komputer Universitas Pendidikan Indonesia (IPK 3,96). Membangun website, perangkat lunak, dan game edukasi 3D, lalu menghidupkannya lewat motion graphic, video sinematik, dan desain visual.
        </p>
        <div class="cover-stats">
          <div>
            <div class="stat-n">7</div>
            <div class="stat-l">Prestasi &amp; Beasiswa</div>
          </div>
          <div>
            <div class="stat-n">11</div>
            <div class="stat-l">Proyek Software &amp; Game</div>
          </div>
          <div>
            <div class="stat-n">9</div>
            <div class="stat-l">Peran Organisasi &amp; Asistensi</div>
          </div>
          <div>
            <div class="stat-n accent">38+</div>
            <div class="stat-l">Karya Video, 3D &amp; Desain</div>
          </div>
        </div>
      </div>

      <div class="cover-photo-wrap">
        <img src="${imgUri('/images/akbar.jpg')}" alt="Muhamad Akbar Imron" />
        <div class="cover-photo-cap">
          <strong>Muhamad Akbar Imron</strong><br />
          Pendidikan Ilmu Komputer · FPMIPA UPI, Bandung
        </div>
      </div>
    </div>

    <div class="cover-links">
      <div>
        <a href="https://hibareit.my.id">hibareit.my.id</a>
        <span class="dot">·</span>
        <a href="mailto:akbarimrons@gmail.com">akbarimrons@gmail.com</a>
        <span class="dot">·</span>
        <a href="https://instagram.com/akbar_diy">@akbar_diy</a>
        <span class="dot">·</span>
        <a href="https://www.linkedin.com/in/muhamad-akbar-imron-31196131a/">LinkedIn</a>
      </div>
      <div>Bandung, Indonesia · Edisi Desember 2026</div>
    </div>
  </section>

  <!-- ==================== PAGE 2: PROFIL, AKADEMIK & STACK ==================== -->
  <section class="page">
    <div class="topbar">
      <strong>MUHAMAD AKBAR IMRON</strong>
      <span class="tag">01 · Profil, Akademik &amp; Teknologi</span>
    </div>

    <div class="sec-head">
      <h1>Tentang &amp; Keahlian</h1>
      <p>Memadukan rekayasa perangkat lunak yang terstruktur dengan desain visual, grafika 3D, dan alur kerja agen AI.</p>
    </div>

    <div class="g-about">
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div class="panel">
          <h4>Ringkasan</h4>
          <p style="font-size:8.8pt;color:var(--body);line-height:1.5;">
            Sehari-hari saya membangun aplikasi web, sistem informasi backend, dan game edukasi interaktif, sekaligus menggarap motion graphic, penyuntingan video, dan pemodelan 3D. Di kampus, saya juga menjadi asisten praktikum dan aktif di organisasi kemahasiswaan—terbiasa menjelaskan konsep teknis rumit secara rapi, jernih, dan mudah dipahami.
          </p>
        </div>

        <div class="panel elev">
          <h4>Pendidikan Saat Ini</h4>
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <strong style="font-size:11.5pt;">Universitas Pendidikan Indonesia</strong>
            <span style="font-size:12pt;font-weight:700;color:var(--royal);">IPK 3,96 / 4,00</span>
          </div>
          <p style="font-size:8.4pt;color:var(--body);margin-top:2px;">FPMIPA · S1 Pendidikan Ilmu Komputer · Angkatan 2024 – Sekarang</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:9px;font-size:8pt;">
            <div style="background:var(--surface);padding:7px 9px;border-radius:8px;border:1px solid var(--mist);">
              <strong>Computational Thinking</strong><br /><span style="color:var(--body);">Memecah masalah rumit jadi langkah terstruktur.</span>
            </div>
            <div style="background:var(--surface);padding:7px 9px;border-radius:8px;border:1px solid var(--mist);">
              <strong>Web &amp; Software Dev</strong><br /><span style="color:var(--body);">Frontend reaktif, backend, REST &amp; WebSocket.</span>
            </div>
            <div style="background:var(--surface);padding:7px 9px;border-radius:8px;border:1px solid var(--mist);">
              <strong>Interactive Multimedia</strong><br /><span style="color:var(--body);">Alat belajar interaktif, simulasi 3D &amp; gamifikasi.</span>
            </div>
            <div style="background:var(--surface);padding:7px 9px;border-radius:8px;border:1px solid var(--mist);">
              <strong>Motion Graphic &amp; 3D</strong><br /><span style="color:var(--body);">Animasi, pemodelan 3D &amp; video sinematik.</span>
            </div>
          </div>
        </div>

        <div class="panel" style="flex:1;display:flex;flex-direction:column;">
          <h4>Kerja Harian dengan Agen AI</h4>
          <div style="display:grid;grid-template-columns:1fr 135px;gap:10px;align-items:center;flex:1;">
            <p style="font-size:8.2pt;color:var(--body);line-height:1.45;">
              Menggunakan agen AI (Claude Code, Antigravity), server MCP (Figma, Blender, Unity, Godot), serta skill modular dan catatan Obsidian terhubung untuk mempercepat pengembangan aplikasi, prototipe 3D, dan dokumentasi proyek.
            </p>
            <img src="${imgUri('/images/blog/vault-graph.webp', 600)}" style="width:135px;height:86px;object-fit:cover;border-radius:8px;border:1px solid var(--mist);" alt="Knowledge Graph" />
          </div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:10px;">
        <div class="panel">
          <h4>Software &amp; Web Engineering</h4>
          <div style="margin-bottom:8px;">
            <div style="font-size:8pt;color:var(--hint);margin-bottom:3px;">Bahasa &amp; Framework</div>
            <div class="pills">
              <span class="pill hot">React.js</span>
              <span class="pill hot">Next.js 16</span>
              <span class="pill">React Native (Expo)</span>
              <span class="pill">TypeScript / JS</span>
              <span class="pill">Node.js</span>
              <span class="pill">Python</span>
              <span class="pill">C / C++</span>
              <span class="pill">C# (Unity)</span>
              <span class="pill">Flutter / Dart</span>
            </div>
          </div>
          <div>
            <div style="font-size:8pt;color:var(--hint);margin-bottom:3px;">Basis Data, AI &amp; Infrastruktur</div>
            <div class="pills">
              <span class="pill hot">PostgreSQL</span>
              <span class="pill">MySQL</span>
              <span class="pill">Firebase</span>
              <span class="pill">Supabase</span>
              <span class="pill">Gemini Live API</span>
              <span class="pill">Docker &amp; Caddy</span>
              <span class="pill">Tailwind CSS</span>
              <span class="pill">Git / GitHub CI</span>
            </div>
          </div>
        </div>

        <div class="panel">
          <h4>Kreatif, 3D &amp; Video</h4>
          <div style="margin-bottom:8px;">
            <div style="font-size:8pt;color:var(--hint);margin-bottom:3px;">3D &amp; Real-Time</div>
            <div class="pills">
              <span class="pill hot">Blender</span>
              <span class="pill hot">Three.js</span>
              <span class="pill">Cycles &amp; EEVEE</span>
              <span class="pill">Unity URP</span>
              <span class="pill">Godot Engine 4</span>
              <span class="pill">PBR Shading</span>
            </div>
          </div>
          <div style="margin-bottom:8px;">
            <div style="font-size:8pt;color:var(--hint);margin-bottom:3px;">Motion Graphic &amp; Desain</div>
            <div class="pills">
              <span class="pill hot">After Effects</span>
              <span class="pill">Adobe Illustrator</span>
              <span class="pill">Photoshop</span>
              <span class="pill">Figma</span>
            </div>
          </div>
          <div>
            <div style="font-size:8pt;color:var(--hint);margin-bottom:3px;">Video Editing &amp; Post-Production</div>
            <div class="pills">
              <span class="pill hot">Premiere Pro</span>
              <span class="pill">DaVinci Resolve</span>
              <span class="pill">Sound Design</span>
              <span class="pill">Color Grading</span>
              <span class="pill">VFX Compositing</span>
            </div>
          </div>
        </div>

        <div class="panel" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <h4>Mata Kuliah Utama</h4>
            <div class="pills">
              <span class="pill">Algoritma &amp; Pemrograman</span>
              <span class="pill">Struktur Data</span>
              <span class="pill">Sistem Operasi</span>
              <span class="pill">Jaringan Komputer</span>
              <span class="pill">Rekayasa Perangkat Lunak</span>
              <span class="pill">Interaksi Manusia &amp; Komputer</span>
            </div>
          </div>
          <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--mist);display:flex;justify-content:space-between;font-size:8pt;color:var(--body);">
            <span><strong style="color:var(--ink);">Bahasa:</strong> Indonesia (Aktif) · Inggris (PTESOL UPI)</span>
            <span><strong style="color:var(--ink);">Domisili:</strong> Bandung, Indonesia</span>
          </div>
        </div>
      </div>
    </div>

    <div class="foot">
      <span>hibareit.my.id</span>
      <span>Halaman 2 / 8</span>
    </div>
  </section>

  <!-- ==================== PAGE 3: APPS & WEB I ==================== -->
  <section class="page">
    <div class="topbar">
      <strong>MUHAMAD AKBAR IMRON</strong>
      <span class="tag">02 · Aplikasi &amp; Web (Bagian 1)</span>
    </div>

    <div class="sec-head">
      <h1>Aplikasi, AI &amp; Web 3D</h1>
      <p>Produk web interaktif, integrasi AI real-time, visualisasi 3D di browser, hingga infrastruktur self-hosting pribadi.</p>
    </div>

    <div class="g3">
      <article class="card">
        <img class="card-img" src="${imgUri('/images/porto/speakprep-landing.png')}" alt="SpeakPrep" />
        <div class="card-body">
          <div class="card-meta">Fullstack &amp; AI Engineer · Nov 2026</div>
          <div class="card-title">SpeakPrep</div>
          <p class="card-text">Studio latihan bicara bahasa Inggris real-time berbasis Gemini Live API dengan percakapan suara dua arah berlatensi rendah dan evaluasi IELTS Band 1.0–9.0.</p>
          <ul class="card-bullets">
            <li>Streaming audio duplex PCM di browser dengan auto-reconnect mulus.</li>
            <li>30 suara Gemini Live, 18 suara Edge Neural, 13 kepribadian &amp; aksen daerah.</li>
            <li>Evaluasi multimodal audio + transkrip lengkap dengan saran kosakata.</li>
            <li>Firebase Auth, sinkronisasi Firestore, dan riwayat skor pengguna.</li>
          </ul>
          <div class="pills"><span class="pill hot">Next.js 16</span><span class="pill">Gemini Live API</span><span class="pill">Firebase</span></div>
          <a class="card-link" href="https://speakprep.hibareit.my.id">speakprep.hibareit.my.id &rarr;</a>
        </div>
      </article>

      <article class="card">
        <img class="card-img" src="${aragonicaHeroImg}" alt="Aragonica Expedition Web" />
        <div class="card-body">
          <div class="card-meta">Web Developer &amp; 3D · Des 2026</div>
          <div class="card-title">Aragonica Expedition (Web 3D)</div>
          <p class="card-text">Situs pameran 3D berbasis scroll untuk game Aragonica: kapal riset KM Maritim I yang terurai menjadi bagian-bagiannya, galeri bingkai 3D melayang, dan musik tema laut.</p>
          <ul class="card-bullets">
            <li>Model kapal riset 3D interaktif dengan animasi exploded-view &amp; label otomatis.</li>
            <li>Kamera orbit &amp; galeri 3D halus memakai Three.js, GSAP ScrollTrigger, dan Lenis.</li>
            <li>Antarmuka dwibahasa (EN/ID) dengan kontrol volume musik langsung di situs.</li>
          </ul>
          <div class="pills"><span class="pill hot">Three.js</span><span class="pill">GSAP</span><span class="pill">Lenis</span><span class="pill">Vite</span></div>
          <a class="card-link" href="https://aragonica.hibareit.my.id">aragonica.hibareit.my.id &rarr;</a>
        </div>
      </article>

      <article class="card">
        <img class="card-img" src="${imgUri('/images/porto/homeserver-cover.webp')}" alt="Home Server Pribadi" />
        <div class="card-body">
          <div class="card-meta">Self-Hosting &amp; DevOps · Nov 2026 – Sekarang</div>
          <div class="card-title">Home Server Pribadi</div>
          <p class="card-text">Pemanfaatan laptop menjadi server 24/7 untuk meng-host portofolio, situs statis per subdomain, SpeakPrep, dan layanan sinkronisasi catatan secara mandiri.</p>
          <ul class="card-bullets">
            <li>Virtualisasi Proxmox VE + Ubuntu Server dengan orkestrasi Docker Compose.</li>
            <li>Caddy melayani subdomain otomatis dengan rilis berversi dan dukungan rollback.</li>
            <li>Pemisahan jalur jaringan: layanan publik via Cloudflare Tunnel, privat via Tailscale.</li>
          </ul>
          <div class="pills"><span class="pill hot">Proxmox VE</span><span class="pill">Docker</span><span class="pill">Caddy</span><span class="pill">Tailscale</span></div>
          <a class="card-link" href="https://hibareit.my.id">hibareit.my.id &rarr;</a>
        </div>
      </article>
    </div>

    <div class="foot">
      <span>hibareit.my.id</span>
      <span>Halaman 3 / 8</span>
    </div>
  </section>

  <!-- ==================== PAGE 4: APPS & WEB II ==================== -->
  <section class="page">
    <div class="topbar">
      <strong>MUHAMAD AKBAR IMRON</strong>
      <span class="tag">03 · Aplikasi &amp; Web (Bagian 2)</span>
    </div>

    <div class="sec-head">
      <h1>Sistem Informasi &amp; Aplikasi Mobile</h1>
      <p>Platform produksi berskala universitas serta aplikasi pendidikan lintas platform untuk guru dan pelajar.</p>
    </div>

    <div class="g3">
      <article class="card">
        <img class="card-img" src="${imgUri('/images/porto/litabmas-dashboard.webp')}" alt="Litabmas & DPPM UPI" />
        <div class="card-body">
          <div class="card-meta">Backend Programmer · Mei 2026 – Sekarang (Magang)</div>
          <div class="card-title">Litabmas &amp; Website DPPM UPI</div>
          <p class="card-text">Platform resmi DPPM UPI untuk pengajuan proposal, penilaian reviewer, dan pelaporan penelitian serta pengabdian dosen se-UPI beserta situs portal informasinya.</p>
          <ul class="card-bullets">
            <li>Logika backend &amp; basis data PostgreSQL untuk alur proposal hingga luaran.</li>
            <li>Panel admin skema, reviewer, mitra, log aktivitas, serta rekap IKU &amp; TKT.</li>
            <li>Direktori grup riset, pusat unduhan SK/panduan, dan antarmuka dwibahasa.</li>
          </ul>
          <div class="pills"><span class="pill hot">PostgreSQL</span><span class="pill">REST API</span><span class="pill">React.js</span><span class="pill">Docker</span></div>
          <a class="card-link" href="https://litabmas.upi.edu">litabmas.upi.edu · dppm.upi.edu &rarr;</a>
        </div>
      </article>

      <article class="card">
        <img class="card-img" src="${imgUri('/images/porto/penaguru-cover.webp')}" alt="PenaGuru" />
        <div class="card-body">
          <div class="card-meta">Mobile Developer · Mobile Programming 2026</div>
          <div class="card-title">PenaGuru</div>
          <p class="card-text">Aplikasi ruang kerja guru SMA/SMK (Android &amp; web) untuk mencatat jurnal kelas secara luring, menyusun rapor otomatis, dan berkonsultasi dengan asisten AI.</p>
          <ul class="card-bullets">
            <li>Jurnal observasi siswa dengan skor 1–5, tag, dikte suara, dan sinkron luring.</li>
            <li>Dua peran terintegrasi: guru mapel &amp; wali kelas dengan ekspor pesan WhatsApp.</li>
            <li>Asisten strategi mengajar berbasis Google Gemini &amp; Supabase RLS.</li>
          </ul>
          <div class="pills"><span class="pill hot">React Native</span><span class="pill">TypeScript</span><span class="pill">Supabase</span><span class="pill">Gemini AI</span></div>
          <a class="card-link" href="https://penaguruku.vercel.app/">penaguruku.vercel.app &rarr;</a>
        </div>
      </article>

      <article class="card">
        <img class="card-img" src="${imgUri('/images/porto/studyduel-ui-duel.webp')}" style="object-fit:contain;background:#f4efe7;padding:4px;" alt="StudyDuel" />
        <div class="card-body">
          <div class="card-meta">Fullstack · LIDM 2026</div>
          <div class="card-title">StudyDuel</div>
          <p class="card-text">Aplikasi belajar mobile berbasis duel kompetitif tempat siswa beradu soal secara langsung dalam mode 1 vs 1, 2 vs 2, maupun offline.</p>
          <ul class="card-bullets">
            <li>Pilihan mata pelajaran, jenjang kelas, dan tingkat kesulitan fleksibel.</li>
            <li>Gamifikasi lengkap: XP, papan peringkat, badge, toko, dan tantangan harian.</li>
            <li>Fitur pertemanan, undangan duel, serta simulasi perangkat Android langsung.</li>
          </ul>
          <div class="pills"><span class="pill hot">Flutter</span><span class="pill">Dart</span><span class="pill">Android Studio</span></div>
          <a class="card-link" href="https://youtu.be/08Av0wQqgjQ">Video demo YouTube &rarr;</a>
        </div>
      </article>
    </div>

    <div class="foot">
      <span>hibareit.my.id</span>
      <span>Halaman 4 / 8</span>
    </div>
  </section>

  <!-- ==================== PAGE 5: GAMES ==================== -->
  <section class="page">
    <div class="topbar">
      <strong>MUHAMAD AKBAR IMRON</strong>
      <span class="tag">04 · Game &amp; Simulasi Interaktif</span>
    </div>

    <div class="sec-head">
      <h1>Game &amp; Simulasi 3D/2D</h1>
      <p>Game edukasi, simulasi sosial, RPG pembelajaran algoritma, hingga horor 3D dengan Unity dan Godot.</p>
    </div>

    <div class="game-grid">
      <article class="card game-feat">
        <img class="card-img" src="${imgUri('/images/porto/aragonica-kapal.webp')}" alt="ARAGONICA EXPEDITION" />
        <div class="card-body">
          <div class="card-meta">Juara 1 Learning Innovation · IMPACT 2026 (Internasional)</div>
          <div class="card-title">ARAGONICA EXPEDITION</div>
          <p class="card-text">Game edukasi kimia maritim 3D bertema terumbu karang dan pengasaman laut. Siswa mengemudikan kapal riset KM Maritim I, menyelam memindai karang, mengoperasikan lab molekul 3D, hingga melakukan restorasi Biorock.</p>
          <ul class="card-bullets">
            <li>Dikendalikan dengan keyboard/mouse atau <strong>stik nirkabel DIY berbasis ESP32 (ESP-NOW)</strong> tanpa internet.</li>
            <li>Integrasi tiga level representasi kimia Johnstone (makroskopis, submikroskopis VSEPR, simbolik).</li>
            <li>Dirancang untuk model satu laptop guru + proyektor kelas di sekolah pesisir.</li>
          </ul>
          <div class="pills"><span class="pill hot">Unity 3D</span><span class="pill">C#</span><span class="pill hot">ESP32 IoT</span><span class="pill">ESP-NOW</span></div>
          <a class="card-link" href="https://aragonica.hibareit.my.id">aragonica.hibareit.my.id &rarr;</a>
        </div>
      </article>

      <article class="card game-small">
        <img class="card-img" src="${imgUri('/images/porto/palta67-gameplay.webp')}" alt="PALTA67" />
        <div class="card-body">
          <div class="card-meta">Unity 6 · C# · NUnit · Nov 2026</div>
          <div class="card-title">PALTA67 — Anti-Gambling EduSim</div>
          <p class="card-text">Simulasi edukasi 2D untuk DKV UPI yang membongkar psikologi manipulatif judi slot online (judol) dan jerat pinjol lewat state machine C# teruji NUnit.</p>
          <a class="card-link" href="https://github.com/akbarimron/PALTA67-AntiGambling-EduSim">GitHub Repository &rarr;</a>
        </div>
      </article>

      <article class="card game-small">
        <img class="card-img" src="${imgUri('/images/porto/grimoire-battle.webp')}" alt="Grimoire's Aegis" />
        <div class="card-body">
          <div class="card-meta">Lead Programmer · Unity &amp; Godot</div>
          <div class="card-title">Grimoire's Aegis: The Scholar Knight</div>
          <p class="card-text">RPG edukasi 2D bergiliran untuk belajar algoritma Searching &amp; Sorting lewat 7 format soal interaktif, buku pseudocode, dan ekspor rapor belajar CSV.</p>
        </div>
      </article>

      <article class="card game-small">
        <img class="card-img" src="${imgUri('/images/porto/multiverse-battle.webp')}" alt="Lost in MultiverseRPG" />
        <div class="card-body">
          <div class="card-meta">Godot Engine 4 · Windows &amp; Android</div>
          <div class="card-title">Lost in MultiverseRPG</div>
          <p class="card-text">RPG board-crawler piksel 16-bit dengan pertarungan bergiliran, QTE parry/dodge, inventaris taktis, dan crafting. Rilis gratis di itch.io.</p>
          <a class="card-link" href="https://hibareit.itch.io/lost-in-multiverserpg">hibareit.itch.io/lost-in-multiverserpg &rarr;</a>
        </div>
      </article>

      <article class="card game-small">
        <img class="card-img" src="${imgUri('/images/porto/room404.webp')}" alt="Room404" />
        <div class="card-body">
          <div class="card-meta">Unity · C# · Proyek OOP</div>
          <div class="card-title">Room404</div>
          <p class="card-text">Game horor first-person 3D di lorong asrama gelap: kumpulkan tiga boneka voodoo dan kabur lewat pintu depan. Dirilis gratis di itch.io.</p>
          <a class="card-link" href="https://hibareit.itch.io/room404">hibareit.itch.io/room404 &rarr;</a>
        </div>
      </article>
    </div>

    <div class="foot">
      <span>hibareit.my.id</span>
      <span>Halaman 5 / 8</span>
    </div>
  </section>

  <!-- ==================== PAGE 6: CREATIVE I (VIDEO, MOTION, 3D) ==================== -->
  <section class="page">
    <div class="topbar">
      <strong>MUHAMAD AKBAR IMRON</strong>
      <span class="tag">05 · Karya Kreatif — Video, Motion Graphic &amp; 3D</span>
    </div>

    <div class="sec-head">
      <h1>Sinematik, Motion &amp; 3D</h1>
      <p>Penyutradaraan, pengambilan gambar, VFX, motion graphic edukasi, hingga pemodelan &amp; render 3D Blender.</p>
    </div>

    <div class="media-grid">
      <div class="media-tile">
        <img src="${imgUri('/intro/opening-45-poster.webp')}" alt="Video pembuka portofolio" />
        <div class="cap"><b>Video Pembuka Portofolio (45 dtk)</b><span>Three.js dan Canvas · hibareit.my.id</span></div>
      </div>
      <div class="media-tile">
        <img src="${imgUri('/images/porto/3d-asrama-depan.webp')}" alt="3D Gedung Asrama UPI" />
        <div class="cap"><b>3D Gedung Asrama UPI</b><span>Blender · Arsitektur &amp; Lighting</span></div>
      </div>
      <div class="media-tile">
        <img src="${imgUri('/images/porto/3d-pantai-isometrik.webp')}" alt="3D Small Isometric Beach" />
        <div class="cap"><b>3D Small Isometric Beach</b><span>Blender · Diorama Siang/Malam</span></div>
      </div>
      <div class="media-tile">
        <img src="${imgUri('/images/porto/3d-rumah-siang.webp')}" alt="3D House in Jungle" />
        <div class="cap"><b>3D House in Jungle</b><span>Blender · Cycles &amp; EEVEE</span></div>
      </div>
      <div class="media-tile">
        <img src="${imgUri('/images/porto/reclaim-blender.webp')}" alt="3D RECLAIM PKM-VGK" />
        <div class="cap"><b>3D Simulasi RECLAIM</b><span>PKM-VGK AMLI 2026 (Juara 2)</span></div>
      </div>
      <div class="media-tile">
        <img src="${imgUri('/images/porto/cin-arm.webp')}" alt="Cinematic Work" />
        <div class="cap"><b>After Movie &amp; Cinematography</b><span>Orientasi Asrama · GenBI · IBAF</span></div>
      </div>
      <div class="media-tile">
        <img src="${imgUri('/images/porto/vfx.webp')}" alt="VFX & Motion" />
        <div class="cap"><b>VFX &amp; Compositing</b><span>Head Explode · Super Power VFX</span></div>
      </div>
      <div class="media-tile">
        <img src="${imgUri('/images/porto/story-asti.webp')}" alt="STEM Storytelling" />
        <div class="cap"><b>Animated Storytelling STEM</b><span>DIMASTI AMLI 2025 &amp; 2026</span></div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:10px;flex:1;">
      <div class="panel">
        <h4>Video Sinematik &amp; VFX (13+ Karya)</h4>
        <ul class="mini-list">
          <li><a href="https://youtu.be/HF6AeH16qT0">After Movie Orientasi Asrama 2025</a><span class="yr">Sorotan</span></li>
          <li><a href="https://youtu.be/cKywpYLCYM0">After Movie GenBI Night 2026</a><span class="yr">Sorotan</span></li>
          <li><a href="https://youtu.be/mapxJG4ZONA">Cinematography IBAF UPI Expo 2026</a><span class="yr">Sorotan</span></li>
          <li><a href="https://youtu.be/HN16RZ3S1OM">Short Movie Fantasy Theme (30 mnt)</a></li>
        </ul>
      </div>
      <div class="panel">
        <h4>Motion Graphic (9+ Karya)</h4>
        <ul class="mini-list">
          <li><a href="https://hibareit.my.id/karya">Video Pembuka Portofolio (45 dtk)</a><span class="yr">Sorotan</span></li>
          <li><a href="https://youtu.be/z1a8KZ65usI">Video Luaran Akhir RECLAIM (PKM-VGK)</a></li>
          <li><a href="https://youtu.be/CODfqjJPLc0">Animated Storytelling (DIMASTI 2025)</a></li>
          <li><a href="https://youtu.be/S2QkIUqsNEk">Logo Entrance DPM KEMAKOM UPI 2025</a></li>
        </ul>
      </div>
      <div class="panel">
        <h4>Pemodelan &amp; Animasi 3D (6 Karya)</h4>
        <ul class="mini-list">
          <li><a href="https://youtu.be/beqFirOuV7o">3D Gedung Asrama UPI (5 render)</a></li>
          <li><a href="https://youtu.be/dxlJYzWW3Qc">3D Small Isometric Beach (4 render)</a></li>
          <li><a href="https://youtu.be/4I0BmvCEn4o">3D House in Jungle Night &amp; Day</a></li>
          <li><a href="https://youtu.be/QvC3nx21HAI">3D Simulasi RECLAIM &amp; Logo Adhyayana</a></li>
        </ul>
      </div>
    </div>

    <div class="foot">
      <span>Lihat seluruh pemutar video &amp; galeri lengkap di hibareit.my.id/karya</span>
      <span>Halaman 6 / 8</span>
    </div>
  </section>

  <!-- ==================== PAGE 7: CREATIVE II (DESIGN & ILLUSTRATION) ==================== -->
  <section class="page">
    <div class="topbar">
      <strong>MUHAMAD AKBAR IMRON</strong>
      <span class="tag">06 · Karya Kreatif — Desain Grafis, Ilustrasi &amp; UI/UX</span>
    </div>

    <div class="sec-head">
      <h1>Desain Visual &amp; Ilustrasi</h1>
      <p>Poster editorial, desain karakter 2D edukasi, identitas merek, kemasan produk, serta antarmuka aplikasi.</p>
    </div>

    <div class="design-grid">
      <div class="design-tile contain">
        <div class="frame"><img src="${imgUri('/images/porto/design-poster-calisthenics.webp')}" alt="Poster Brutalism" /></div>
        <div class="cap">Poster Brutalism Calisthenics<span>Desain Poster · Tipografi</span></div>
      </div>
      <div class="design-tile contain">
        <div class="frame"><img src="${imgUri('/images/porto/ink-monster.webp')}" alt="Character Design inkART" /></div>
        <div class="cap">Character Design 2D — inkART<span>5 Lembar Aset Media Unplugged</span></div>
      </div>
      <div class="design-tile contain">
        <div class="frame"><img src="${imgUri('/images/porto/design-vector-karakter.webp')}" alt="Vector Art 2D" /></div>
        <div class="cap">Vector Art 2D Karakter Manusia<span>Ilustrasi Vektor</span></div>
      </div>
      <div class="design-tile contain">
        <div class="frame"><img src="${imgUri('/images/porto/design-maskot.webp')}" alt="Maskot Perry" /></div>
        <div class="cap">Maskot Perry (Tas Belanja)<span>Character Illustration</span></div>
      </div>
      <div class="design-tile">
        <div class="frame"><img src="${imgUri('/images/porto/design-ui-app.webp')}" alt="UI Calisknow" /></div>
        <div class="cap">Desain UI Aplikasi Calisknow<span>Mobile UI/UX · Figma</span></div>
      </div>
      <div class="design-tile contain">
        <div class="frame"><img src="${imgUri('/images/porto/design-kulityea-kemasan.webp')}" alt="Kemasan KulitYea" /></div>
        <div class="cap">KulitYea — Logo &amp; Kemasan<span>Rise Up Fest Entrepreneur 2026</span></div>
      </div>
      <div class="design-tile contain">
        <div class="frame"><img src="${imgUri('/images/porto/design-logo-reclaim.webp')}" alt="Logo RECLAIM" /></div>
        <div class="cap">Identitas Logo RECLAIM<span>PKM-VGK AMLI 2026</span></div>
      </div>
      <div class="design-tile contain">
        <div class="frame"><img src="${imgUri('/images/porto/design-pkpmi-santunan.webp')}" alt="Poster PKPMI" /></div>
        <div class="cap">Seri Poster PKPMI Bandung<span>5 Desain Publikasi Organisasi</span></div>
      </div>
    </div>

    <div class="foot">
      <span>hibareit.my.id/karya</span>
      <span>Halaman 7 / 8</span>
    </div>
  </section>

  <!-- ==================== PAGE 8: PRESTASI, RISET, ORGANISASI & KONTAK ==================== -->
  <section class="page">
    <div class="topbar">
      <strong>MUHAMAD AKBAR IMRON</strong>
      <span class="tag">07 · Prestasi, Riset, Organisasi &amp; Kontak</span>
    </div>

    <div class="sec-head" style="margin-bottom:8px;">
      <h1>Rekam Jejak &amp; Kolaborasi</h1>
      <p>Penghargaan akademik, penelitian bersama dosen, kepemimpinan kampus, dan kanal kontak langsung.</p>
    </div>

    <div style="display:grid;grid-template-columns:1.15fr 1fr;gap:12px;flex:1;min-height:0;">
      <div style="display:flex;flex-direction:column;gap:9px;">
        <div class="panel elev">
          <h4>Beasiswa &amp; Penghargaan Utama</h4>
          <div style="display:grid;grid-template-columns:1fr 78px 78px;gap:8px;align-items:center;">
            <div>
              <strong style="font-size:10pt;">Penerima Beasiswa Bank Indonesia (GenBI)</strong>
              <p style="font-size:7.8pt;color:var(--body);margin-top:2px;line-height:1.35;">Lolos seleksi berkas, esai ekonomi digital, dan wawancara panel mewakili UPI di barisan Generasi Baru Indonesia.</p>
            </div>
            <img src="${imgUri('/images/porto/award-impact-trophy.webp')}" style="width:78px;height:56px;object-fit:cover;border-radius:7px;border:1px solid var(--mist);" alt="IMPACT 2026" />
            <img src="${imgUri('/images/porto/award-pkm-juara2.webp')}" style="width:78px;height:56px;object-fit:cover;border-radius:7px;border:1px solid var(--mist);" alt="PKM-VGK 2026" />
          </div>
          <ul class="mini-list" style="margin-top:6px;">
            <li><span><strong>Juara 1 Learning Innovation, IMPACT 2026</strong> (Internasional, UMRAH)</span><span class="yr">2026</span></li>
            <li><span><strong>Juara 2 &amp; Pendanaan PKM-VGK AMLI 2026</strong> — Video "RECLAIM"</span><span class="yr">2026</span></li>
            <li><span><strong>Pendanaan Rise Up Fest Entrepreneur</strong> — Produk KulitYea</span><span class="yr">2026</span></li>
            <li><span><strong>Medali Perunggu PKM-GFT AMLI 2025</strong> (Nasional)</span><span class="yr">2025</span></li>
            <li><span><strong>Juara Harapan 1 DIMASTI AMLI 2025</strong> &amp; <strong>Finalis LIDM UPI 2025</strong></span><span class="yr">2025</span></li>
          </ul>
        </div>

        <div class="panel" style="flex:1;display:flex;flex-direction:column;gap:10px;">
          <h4 style="margin-bottom:0;">Penelitian Bersama Dosen</h4>
          <div style="display:grid;grid-template-columns:112px 1fr;gap:10px;align-items:center;">
            <img src="${imgUri('/images/porto/water-smpn-purwakarta.webp', 500)}" style="width:112px;height:66px;object-fit:cover;border-radius:8px;border:1px solid var(--mist);" alt="IoT Water Filtration" />
            <div style="font-size:7.8pt;color:var(--body);line-height:1.36;">
              <strong style="color:var(--ink);">IoT Smart Water Filtration System</strong> — Perangkat pemantau &amp; penyaring air otomatis ESP32 (kekeruhan, TDS, ketinggian air, suhu, kekentalan, pH).
            </div>
          </div>
          <div style="display:grid;grid-template-columns:112px 1fr;gap:10px;align-items:center;margin-top:7px;">
            <img src="${imgUri('/images/porto/rapat-litabmas-2.webp', 500)}" style="width:112px;height:66px;object-fit:cover;border-radius:8px;border:1px solid var(--mist);" alt="Litabmas DPPM UPI" />
            <div style="font-size:7.8pt;color:var(--body);line-height:1.36;">
              <strong style="color:var(--ink);">Pengembang Web Litabmas &amp; DPPM UPI</strong> — Mendukung sistem informasi penelitian dosen se-UPI (PostgreSQL, REST API, Docker).<br />
              <strong style="color:var(--ink);display:inline-block;margin-top:2px;">Smart Badminton Racket</strong> — Riset olahraga bersama dosen (belum dipublikasikan).
            </div>
          </div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:9px;">
        <div class="panel" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <h4>Organisasi, Asistensi &amp; Mentoring</h4>
            <ul class="mini-list">
              <li><span><strong>Generasi Baru Indonesia (GenBI)</strong> · Edukasi literasi finansial &amp; sosial</span><span class="yr">2026–</span></li>
              <li><span><strong>Wakil Ketua Umum UKM IBAF UPI</strong> · Organisasi kebugaran GYMUPI</span><span class="yr">25–26</span></li>
              <li><span><strong>Divisi Kominfo, Kabinet Asrama UPI</strong> · Publikasi, media &amp; aftermovie</span><span class="yr">24–26</span></li>
              <li><span><strong>Badan Aspirasi, DPM KEMAKOM UPI</strong> · Legislasi &amp; aspirasi mahasiswa</span><span class="yr">25–26</span></li>
              <li><span><strong>Asisten Praktikum Struktur Data</strong> · 70+ mahasiswa (C/C++, Tree/Graph)</span><span class="yr">UPI</span></li>
              <li><span><strong>Asisten Matematika Informatika, Kalkulus &amp; Basis Data</strong> · FPMIPA</span><span class="yr">UPI</span></li>
              <li><span><strong>Asisten Peneliti inkART &amp; Mentor Asrama Mahasiswa UPI</strong></span><span class="yr">UPI</span></li>
            </ul>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;margin-top:8px;">
            <img src="${imgUri('/images/porto/genbi-youthfest.webp', 450)}" style="width:100%;height:54px;object-fit:cover;border-radius:7px;border:1px solid var(--mist);" alt="GenBI" />
            <img src="${imgUri('/images/porto/basdat-asisten.webp', 450)}" style="width:100%;height:54px;object-fit:cover;border-radius:7px;border:1px solid var(--mist);" alt="Asistensi Praktikum" />
            <img src="${imgUri('/images/porto/award-impact-ceremony.webp', 450)}" style="width:100%;height:54px;object-fit:cover;border-radius:7px;border:1px solid var(--mist);" alt="IMPACT Ceremony" />
          </div>
        </div>

        <div class="panel" style="background:var(--ink-deep);color:var(--paper);border-color:var(--ink-deep);">
          <h4 style="color:#ff8a5c;">Mari Berkolaborasi</h4>
          <p style="font-size:8.6pt;color:rgba(255,250,243,0.82);line-height:1.4;">
            Terbuka untuk pembuatan website &amp; software, game edukasi, motion graphic, editing video, dan desain 3D.
          </p>
          <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px 14px;font-size:8.4pt;font-weight:600;color:var(--paper);">
            <a href="mailto:akbarimrons@gmail.com">akbarimrons@gmail.com</a>
            <a href="https://hibareit.my.id">hibareit.my.id</a>
            <a href="https://instagram.com/akbar_diy">IG @akbar_diy</a>
            <a href="https://www.linkedin.com/in/muhamad-akbar-imron-31196131a/">LinkedIn</a>
          </div>
        </div>
      </div>
    </div>

    <div class="foot">
      <span>© 2026 Muhamad Akbar Imron · Bandung, Indonesia</span>
      <span>Halaman 8 / 8</span>
    </div>
  </section>

</body>
</html>`

async function run() {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] })
  const ctx = await browser.newContext({ deviceScaleFactor: 2 })

  // 1. Build CV PDF + visual screenshot check
  const cvPage = await ctx.newPage()
  await cvPage.setViewportSize({ width: 794, height: 1123 })
  await cvPage.setContent(cvHtml, { waitUntil: 'load' })
  await cvPage.evaluate(() => document.fonts.ready)
  await cvPage.pdf({
    path: path.join(ROOT, 'public/docs/CV-Muhamad-Akbar-Imron.pdf'),
    format: 'A4',
    printBackground: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
    preferCSSPageSize: true,
  })
  await cvPage.screenshot({ path: path.join(SCRATCH, 'cv-page-1.png'), fullPage: true })
  const cvOverflow = await cvPage.evaluate(() => ({
    scrollHeight: document.body.scrollHeight,
    clientHeight: document.body.clientHeight,
    ratio: +(document.body.scrollHeight / document.body.clientHeight).toFixed(3),
  }))
  console.log('CV rendered:', cvOverflow)

  // 2. Build Portfolio PDF + per-page screenshots
  const poPage = await ctx.newPage()
  await poPage.setViewportSize({ width: 1123, height: 794 })
  await poPage.setContent(portfolioHtml, { waitUntil: 'load' })
  await poPage.evaluate(() => document.fonts.ready)
  await poPage.pdf({
    path: path.join(ROOT, 'public/docs/Portfolio-Muhamad-Akbar-Imron.pdf'),
    format: 'A4',
    landscape: true,
    printBackground: true,
    margin: { top: '0', right: '0', bottom: '0', left: '0' },
    preferCSSPageSize: true,
  })

  const pages = await poPage.locator('.page').all()
  for (let i = 0; i < pages.length; i++) {
    await pages[i].screenshot({ path: path.join(SCRATCH, `portfolio-p${i + 1}.png`) })
  }
  console.log(`Portfolio rendered: ${pages.length} pages`)

  await browser.close()
}

run().catch((err) => { console.error(err); process.exit(1) })
