// English overrides for data/blog.js and data/agents.js. `body` merges by index:
// keep the same number and order of blocks. Code blocks and images are taken from the base.
export const posts = {
  'obsidian-otak-kedua': {
    title: 'Obsidian as a second brain',
    summary: 'A brief overview of how I organize coursework, projects, and AI tool notes in one connected graph.',
    tags: ['Obsidian', 'Notes'],
    body: [
      { p: 'I keep my university notes, projects, and AI references in a single Obsidian vault synced across devices, so ideas and study material stay accessible from both my laptop and phone.' },
      { h: 'Note system highlights' },
      { list: ['Simple grouping by main area: coursework, projects, tech/AI references, and self-study notes.', 'Using [[wikilinks]] to connect meeting notes, project plans, and progress logs instead of leaving them scattered.', 'Plain Markdown keeps everything lightweight, portable, and easy to work with alongside AI tools.'] },
      { caption: 'Visualisation of the note link graph: each node represents a note and each line shows a connection between topics.' },
    ],
  },
  'mcp-server': {
    title: 'MCP: connecting AI agents to Figma, Blender, and Unity',
    summary: 'Highlights of how the Model Context Protocol gives AI agents direct access to design, 3D, and game tools.',
    tags: ['MCP', 'AI agents'],
    body: [
      { p: 'Standard AI agents usually work only with text and code. With MCP (Model Context Protocol), an agent can interact directly with creative and technical tools like Figma, Blender, and Unity.' },
      { h: 'Cross-tool workflow highlights' },
      { list: ['UI/UX design: reading component structure and speeding up design iterations through Figma MCP.', '3D assets: organizing, refining, and exporting assets with Blender MCP.', 'Game development: connecting assets and scene workflows into Unity MCP or Godot MCP.'] },
      { caption: 'Overview graph of connected AI tool references, skills, and MCP workflows.' },
      { h: 'Key takeaways' },
      { list: ['Connected tools cut down repetitive handoffs between apps.', 'Agent output still needs visual and functional verification before shipping.'] },
    ],
  },
  'agen-cli': {
    title: 'AI agents and a personal laptop home server',
    summary: 'Highlights of my daily AI agent tools and running a personal home server on a laptop for web projects and notes.',
    tags: ['AI agents', 'Home Server'],
    body: [
      { p: 'In my day-to-day workflow, I combine several AI agents depending on the task—from terminal coding and IDE-based development to quick automation helpers.' },
      { h: 'Tool highlights' },
      { list: ['Claude Code: assists with coding, scripting, and project testing straight from the terminal.', 'Antigravity (Gemini): an agentic IDE environment for web development, animation, and research.', 'CLI and chat assistants: lightweight automation and quick access when away from the desk.'] },
      { h: 'A home server running on a laptop' },
      { p: 'For personal hosting and experiments, I run a home server on a repurposed laptop set up for 24/7 operation. It hosts containerized services including this portfolio, static web projects, and note synchronization.' },
      { caption: 'High-level home server overview: public services routed via Cloudflare Tunnel, private services via Tailscale.' },
      { h: 'Management highlights' },
      { list: ['Clear separation between public and private access: Cloudflare Tunnel for public sites, Tailscale for private tools.', 'Credentials and sensitive values stay separated from agent chats for security.'] },
    ],
  },
  'skill-agen': {
    title: 'Skills: reusable instructions for agents',
    summary: 'How reusable SKILL.md instruction packs help keep AI agent output consistent across tasks.',
    tags: ['Skills', 'AI agents'],
    body: [
      { p: 'A skill is a concise instruction pack stored in a SKILL.md file for a specific kind of task. Agents load a skill only when relevant, keeping conversations focused and clean.' },
      { h: 'Skill category highlights' },
      { list: ['Design, UI/UX, and motion: keeping typography, contrast, and visual rhythm consistent.', 'Web and code development: architecture standards, API integration, and verification.', 'Automation, 3D, and documentation: speeding up repeatable technical workflows.'] },
      { h: 'Skills and working roles' },
      { p: 'Alongside skills that define how a task is done, separating working roles helps match the right approach—whether for production code, design exploration, or technical writing.' },
    ],
  },
}

export const vaultStats = [
  { label: 'notes in the Obsidian vault' },
  { label: 'links between notes' },
  { label: 'notes in the AI Tools folder' },
  { label: 'skills listed in the Master Skill Directory' },
]

export const agentGroups = [
  { label: 'Agents', note: 'Write code, run commands, and tidy notes directly in the project folders and the vault.' },
  { label: 'MCP servers', note: 'Give agents access to design apps, 3D tools, and game engines.' },
  { label: 'CLI', note: 'Command-line tools the agents call, and that I use myself on the server.' },
  { label: 'Skills', note: 'Reusable instruction packs for consistent design, code, and automation workflows.' },
]
