import { R } from '../merge'

export const hki = {
  title: 'The RECLAIM copyright is on record at the Ministry of Law',
  text: "This is the copyright registration for my team's constructive idea video, second place at PKM-VGK AMLI 2026. My part of it: the technology concept, the UI/UX design, and the animation and visuals.",
  facts: [
    { label: 'Type of work', value: 'Video recording' },
    { label: 'First published', value: '20 October 2026, Bandung' },
    { label: 'Protected for', value: '50 years from first publication' },
    { label: 'Registration number', value: '001598465' },
  ],
  note: 'I covered the addresses, the signature and the QR code for privacy.',
  alt: 'Copyright registration letter number 001598465 from the Indonesian Ministry of Law for the RECLAIM video',
  detail: {
    facts: R({
      'Registration number': '001598465',
      Application: 'EC002026222719, 6 November 2026',
      Type: 'Video recording',
      'First published': '20 October 2026, Bandung',
      Protection: '50 years from first publication',
      'Creators and holders': 'Tasya Alya Kamila, Muhamad Akbar Imron, and three team members',
    }),
    paragraphs: [
      'Registered title (in Indonesian): Video Gagasan Konstruktif: Precision Land Restoration dan Circular Improvement Berbasis STEM untuk Rehabilitasi Lahan Pascatambang guna Mendukung Kemandirian Pangan.',
      'In the RECLAIM team I worked on the technology concept (the dashboard and the decision support system), the UI/UX design, and the animation and visuals in the video.',
    ],
    proofs: [
      { title: 'Copyright registration letter. Addresses, signature and QR code are covered for privacy.' },
      { title: 'The registered video: RECLAIM, final output of PKM-VGK AMLI 2026' },
      { title: 'RECLAIM 3D simulation' },
      { title: 'Second place announcement at PKM-VGK AMLI, with the team at FPMIPA UPI' },
    ],
  },
}

export const wall = {
  impact: { mark: '1st place', at: 'Learning Innovation, IMPACT 2026', level: 'International' },
  'pkm-vgk': { mark: '2nd place', at: 'PKM-VGK AMLI 2026, with RECLAIM', level: 'National' },
  riseup: { mark: 'Funded', at: 'Rise Up Fest 2026, for KulitYea', level: 'Business competition' },
  dimasti: { mark: 'Honorable mention', at: 'STEM storytelling, DIMASTI AMLI 2025', level: 'National' },
  'pkm-gft': { mark: 'Bronze', at: 'PKM-GFT AMLI 2025', level: 'National' },
  lidm: { mark: 'Finalist', at: 'LIDM UPI 2025', level: 'Microteaching category' },
  'genbi-beasiswa': { mark: 'Scholarship', at: 'Bank Indonesia, GenBI', level: 'Active' },
}
