// Section "Kerja dengan agen AI" di beranda.
// Angka vault dihitung dari /srv/obsidian/College oleh tools/vault-graph.mjs (14 Des 2026),
// jumlah skill = baris tabel di catatan "Master Skill Directory". Hitung ulang sebelum mengubahnya.
export const vaultStats = [
  { id: 'notes', value: 625, label: 'catatan di vault Obsidian' },
  { id: 'links', value: 1871, label: 'tautan antar-catatan' },
  { id: 'ai', value: 84, label: 'catatan di folder AI Tools' },
  { id: 'skills', value: 90, label: 'skill tercatat di Master Skill Directory' },
]

export const agentGroups = [
  {
    id: 'agents',
    label: 'Agen',
    items: ['Claude Code', 'Antigravity (Gemini)', 'opencode', 'Hermes Agent'],
    note: 'Menulis kode, menjalankan perintah, dan merapikan catatan langsung di folder proyek dan vault.',
  },
  {
    id: 'mcp',
    label: 'Server MCP',
    items: ['Figma', 'Canva', 'Sculta', 'Blender MCP', 'Unity MCP', 'Godot-AI MCP'],
    note: 'Memberi agen akses ke aplikasi desain, 3D, dan game engine.',
  },
  {
    id: 'cli',
    label: 'CLI',
    items: ['sculta', 'gh', 'ffmpeg', 'npx skills', 'Docker Compose', 'tailscale'],
    note: 'Alat baris perintah yang dipanggil agen, dan yang saya pakai sendiri di server.',
  },
  {
    id: 'skills',
    label: 'Skill',
    items: ['antislop', 'ui-ux-pro-max', 'Superpowers', 'HyperFrames', 'Three.js suite', 'sculta'],
    note: 'Paket instruksi yang bisa dipakai ulang. Bagian ini ditulis dengan aturan antislop.',
  },
]

export const agentGraph = { image: 'graph-ai-tools', notes: 114, links: 295 }
