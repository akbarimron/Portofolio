// Section "Kesukaan" di beranda: Obsidian, agen AI lewat MCP, dan IoT.
// Bola catatannya digambar dari vault3d.json (tools/vault-graph.mjs), jadi bentuknya ikut dari sana.
// Urutan `sensors` = tiga di kiri papan, tiga di kanan (gambarnya di components/likes/scene.js).
export const likes = {
  title: 'Kesukaan saya: Obsidian, AI dan MCP, IoT',
  acts: [
    { id: 'obsidian', name: 'Obsidian', text: 'Kuliah, proyek, sampai jadwal latihan saya catat di sini. Satu titik satu catatan, satu garis satu tautan, dan bentuknya dihitung dari vault saya.' },
    { id: 'agen', name: 'AI dan MCP', text: 'Kode, catatan, dan aset saya kerjakan bareng agen AI hampir tiap hari.' },
    { id: 'iot', name: 'IoT', text: 'ESP32 membaca sensor air, lalu hasilnya tampil di layar. Ini isi alat pemantau air yang saya kerjakan bersama tim peneliti.' },
  ],
  groups: [{ id: 1, label: 'AI' }, { id: 2, label: 'Proyek' }, { id: 3, label: 'Kuliah' }, { id: 0, label: 'Lainnya' }],
  sensors: ['Kekeruhan', 'TDS', 'Ketinggian air', 'Suhu', 'Kekentalan', 'pH'],
  devices: [
    { id: 'water', research: 'water', image: 'water-1', name: 'Pemantau dan penyaring air', text: 'Semua probe masuk ke satu kotak berlayar. Casing, pompa, dan jalur pipanya dirakit jadi satu prototipe.', alt: 'Prototipe di atas meja kayu: kotak hitam berlayar, probe pH biru, sensor suhu, dan pipa' },
    { id: 'stick', project: 'aragonica', image: 'aragonica-stik', name: 'Stik Aragonica Expedition', text: 'Joystick dan tombolnya terhubung lewat ESP-NOW ke dongle USB di komputer.', alt: 'Stik game hitam buatan sendiri dengan dua joystick dan tombol warna-warni' },
  ],
}
