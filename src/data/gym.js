// Kalistenik: isi halaman /kalistenik dan cuplikannya di beranda.
// Sumber: catatan "Workout Schedule" di vault (diperbarui 16 Nov 2026). Angkanya target latihan, bukan rekor.
// `move` = gerakan di components/gym/moves.js.
export const gym = {
  home: {
    title: 'Saya juga latihan kalistenik',
    text: 'Bebannya badan sendiri. Selasa untuk tarikan eksplosif, Jumat untuk menahan posisi, dan dua-duanya ditutup dengan lari.',
    cta: 'Baca blog kalistenik',
    phases: [
      { name: 'Gantung', cue: 'Badan lurus, siku terbuka penuh.' },
      { name: 'Tarik', cue: 'Secepat dan setinggi mungkin.' },
      { name: 'Lewat', cue: 'Dada didorong melewati palang.' },
      { name: 'Kunci', cue: 'Dorong sampai siku lurus di atas.' },
    ],
  },
  title: 'Kalistenik',
  intro: 'Saya latihan dua kali seminggu di palang, lalu lari. Halaman ini isinya program yang saya jalani dan alasan di baliknya.',
  week: {
    title: 'Dua hari latihan, lima hari pulih',
    text: 'Tiap sesi 65 sampai 75 menit. Di antaranya ada jeda 48 sampai 72 jam supaya siku dan bahu sempat pulih.',
    rest: 'Pulih',
    days: [
      { name: 'Senin', short: 'Sen' },
      { name: 'Selasa', short: 'Sel', focus: 'Tarikan', minutes: '65-75 menit', to: 'selasa' },
      { name: 'Rabu', short: 'Rab' },
      { name: 'Kamis', short: 'Kam' },
      { name: 'Jumat', short: 'Jum', focus: 'Tahanan', minutes: '65-75 menit', to: 'jumat' },
      { name: 'Sabtu', short: 'Sab' },
      { name: 'Minggu', short: 'Min' },
    ],
  },
  sessions: [
    {
      id: 'selasa', title: 'Selasa: tarikan eksplosif',
      moves: [
        { move: 'muscleup', name: 'Muscle-up', dose: '4 set, 3-4 kali', big: '4 × 3-4', cue: 'Tarik cepat, dorong dada melewati palang, lalu kunci siku di atas.' },
        { move: 'pullup', name: 'Strict pull-up', dose: '4 set, 6-8 kali', big: '4 × 6-8', cue: 'Dada menyentuh palang, turun sampai gantung penuh, kaki tidak diayun.' },
        { move: 'bardip', name: 'Straight bar dip', dose: '4 set, 8-10 kali', big: '4 × 8-10', cue: 'Turun sampai dada bawah menyentuh palang, naik dengan cepat.' },
        { move: 'pushup', name: 'Push-up eksplosif', dose: '3 set, 10-12 kali', big: '3 × 10-12', cue: 'Tangan di atas balok supaya turunnya lebih dalam, lalu lepas dari balok saat naik.' },
        { move: 'toes', name: 'Toes to bar', dose: '3 set, 8-10 kali', big: '3 × 8-10', cue: 'Angkat kaki pelan sampai ujungnya menyentuh palang.' },
        { move: 'run', name: 'Lari zona 2', dose: '25 menit, 130-145 bpm', big: '25 menit', cue: 'Kecepatannya masih enak dipakai mengobrol.' },
        { move: 'deadhang', name: 'Dead hang', dose: '2 set, 45-60 detik', big: '2 × 45-60 dtk', cue: 'Menggantung diam untuk meregangkan punggung sesudah lari.' },
      ],
    },
    {
      id: 'jumat', title: 'Jumat: tahan posisi',
      moves: [
        { move: 'frontlever', name: 'Tuck front lever', dose: '4 set, 12-15 detik', big: '4 × 12-15 dtk', cue: 'Lengan lurus, bahu ditekan turun, pinggul setinggi bahu.' },
        { move: 'pike', name: 'Pike push-up', dose: '4 set, 6-8 kali', big: '4 × 6-8', cue: 'Kepala turun ke depan tangan, lalu dorong lantai menjauh.' },
        { move: 'row', name: 'Australian pull-up', dose: '4 set, 8-10 kali', big: '4 × 8-10', cue: 'Rapatkan tulang belikat dan tahan satu detik di atas.' },
        { move: 'dips', name: 'Parallel bar dip', dose: '3 set, 8-10 kali', big: '3 × 8-10', cue: 'Siku menekuk 90 derajat, badan sedikit condong ke depan.' },
        { move: 'lsit', name: 'L-sit', dose: '3 set, 15-20 detik', big: '3 × 15-20 dtk', cue: 'Lutut dikunci lurus, ujung kaki menunjuk ke depan.' },
        { move: 'tempo', name: 'Lari tempo', dose: '20 menit', big: '20 menit', cue: 'Pemanasan lima menit, tempo sepuluh menit, lalu empat kali lari cepat 30 detik.' },
      ],
    },
  ],
  why: {
    title: 'Alasan urutannya begini',
    items: [
      { big: '1', title: 'Palang dulu, lari belakangan', text: 'Muscle-up butuh otot yang masih segar. Kalau lari duluan, bentuk gerakannya berantakan dan bahu jadi korban.' },
      { big: '2×', title: 'Cukup dua sesi penuh', text: 'Tendon siku pulih lebih lambat daripada otot, jadi saya batasi dua sesi seminggu supaya siku tidak sakit.' },
      { big: '300 ml', title: 'Minum sebelum lari', text: 'Sebelum mulai lari saya minum 300 sampai 500 ml air dengan sejumput garam supaya tidak kram.' },
    ],
  },
  ibaf: {
    title: 'Dari palang ke UKM IBAF',
    text: 'IBAF (Ideal Body and Fitness) adalah unit kegiatan mahasiswa UPI di bidang kebugaran. Saya jadi Wakil Ketua Umum dari Juni 2025 sampai Juni 2026, ikut membuat situsnya, dan merekam video Expo 2026.',
    video: { label: 'Tonton video IBAF UPI Expo 2026', href: 'https://youtu.be/mapxJG4ZONA' },
    photos: [
      { image: 'ibaf-gym', title: 'Setelah latihan bersama di ruang gym' },
      { image: 'ibaf-arahan', title: 'Pengarahan sebelum latihan di luar ruangan' },
      { image: 'ibaf-gedung', title: 'Anggota IBAF di depan gedung olahraga' },
    ],
    works: [
      { image: 'design-poster-calisthenics', title: 'Poster kalistenik buatan saya, fotonya juga saya' },
      { image: 'design-ui-app', title: 'Calisknow, rancangan UI aplikasi latihan kalistenik' },
    ],
  },
}
