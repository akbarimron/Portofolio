// Panggung pembuka: karakter memegang satu benda di ujung jari, lalu kapalnya berlayar.
// `at` = rentang gulir (0..1) saat papan keterangan tergantung di layar; lihat components/voyage/timing.js.
export const voyage = {
  objects: [
    { id: 'ship', label: 'Game', text: 'Kapal riset Aragonica Expedition, game 3D untuk kelas.', to: '#aragonica' },
    { id: 'stick', label: 'IoT', text: 'Stik ESP32 yang mengemudikan kapalnya.', to: '#stik' },
    { id: 'graph', label: 'AI', text: 'Catatan AI Tools di vault Obsidian saya, dengan tautan aslinya.', to: '#kesukaan' },
    { id: 'bell', label: 'Kalistenik', text: 'Muscle-up hari Selasa, front lever hari Jumat.', to: '/kalistenik' },
  ],
  signs: [
    {
      id: 'ship', at: [0.135, 0.235], side: 'left', image: 'aragonica-laut',
      title: 'Aragonica Expedition',
      text: 'Satu kelas naik satu kapal riset. Gurunya cukup bawa satu laptop, satu proyektor, dan satu stik.',
      note: 'Juara 1 Learning Innovation, IMPACT 2026',
    },
    {
      id: 'village', at: [0.285, 0.385], side: 'right', image: 'aragonica-kampung',
      title: 'Kampung pesisir',
      text: 'Di pulaunya ada mercusuar, rumah panggung warna-warni, dan perahu nelayan yang bersandar di dermaga.',
    },
    {
      id: 'bridge', at: [0.455, 0.55], side: 'left', image: 'aragonica-ruang-kemudi',
      title: 'Ruang kemudi',
      text: 'Siswa memutar kemudi dan menurunkan jangkar lewat stik. Sonar dan peta menyala di layar depannya.',
    },
    {
      id: 'reef', at: [0.635, 0.735], side: 'right', image: 'aragonica-terumbu',
      title: 'Terumbu yang memutih',
      text: 'Di bawah laut siswa memindai pH, menanam lamun, lalu menyalakan Biorock. Warna karangnya balik pelan-pelan.',
    },
    {
      id: 'lab', at: [0.765, 0.868], side: 'left', image: 'aragonica-molekul',
      title: 'Lab molekul',
      text: 'Ion kalsium dan karbonat disusun jadi CaCO₃, bahan rangka karang. Di sini materi VSEPR dan Hukum Henry dipakai.',
    },
  ],
  stick: {
    title: 'Stiknya kami rakit sendiri',
    text: 'Cangkang cetak 3D, isinya ESP32. Sinyalnya langsung ke dongle USB di laptop guru, jadi kelas tanpa internet pun bisa main.',
    parts: ['ESP32-WROOM-32D', 'Dua joystick dan delapan tombol', 'Baterai 18650 dengan pengisi TP4056', 'ESP-NOW 2,4 GHz ke dongle USB'],
    image: 'aragonica-stik',
  },
  web: 'https://aragonica.hibareit.my.id',
  project: 'aragonica',
}
