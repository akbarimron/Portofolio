// Menu utama. `to` = halaman (+ #section). Label dari i18n/ui.*.js dengan kunci `nav.<key>`.
// `section` = id section di beranda yang menyalakan menu itu saat sedang terlihat.
export const nav = [
  { key: 'projects', to: '/#projects', section: 'projects' },
  { key: 'likes', to: '/#kesukaan', section: 'kesukaan' },
  { key: 'github', to: '/#github', section: 'github' },
  { key: 'gym', to: '/kalistenik', page: '/kalistenik' },
  { key: 'works', to: '/karya', page: '/karya' },
  { key: 'college', to: '/kuliah', page: '/kuliah' },
  { key: 'blog', to: '/blog', page: '/blog' },
]

export const homeSections = nav.filter((n) => n.section).map((n) => n.section)
