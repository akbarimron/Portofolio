// Menu utama. `to` = halaman (+ #section). Label dari i18n/ui.*.js dengan kunci `nav.<key>`.
// `section` = id section di beranda yang menyalakan menu itu saat sedang terlihat.
export const nav = [
  { key: 'apps', to: '/#projects', section: 'projects' },
  { key: 'games', to: '/#games', section: 'games' },
  { key: 'works', to: '/karya', page: '/karya' },
  { key: 'college', to: '/kuliah', page: '/kuliah' },
  { key: 'blog', to: '/blog', page: '/blog' },
  { key: 'documents', to: '/#documents', section: 'documents' },
]

export const homeSections = nav.filter((n) => n.section).map((n) => n.section)
