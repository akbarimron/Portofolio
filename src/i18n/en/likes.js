export const likes = {
  title: 'What I like: Obsidian, AI and MCP, IoT',
  acts: [
    { text: 'Classes, projects, even my training plan are written down here. One dot is one note, one line is one link, and the shape is computed from my own vault.' },
    { name: 'AI and MCP', text: 'I work on code, notes, and assets with AI agents almost every day.' },
    { text: 'An ESP32 reads the water sensors and shows the result on a screen. This is the inside of a water monitor I work on with a research team.' },
  ],
  groups: [{}, { label: 'Projects' }, { label: 'Classes' }, { label: 'Other' }],
  sensors: ['Turbidity', 'TDS', 'Water level', 'Temperature', 'Viscosity', 'pH'],
  devices: [
    { name: 'Water monitor and filter', text: 'Every probe goes into one box with a screen. The case, pump, and pipes are assembled into a single prototype.', alt: 'The prototype on a wooden table: a black box with a screen, a blue pH probe, a temperature sensor, and a pipe' },
    { name: 'Aragonica Expedition controller', text: 'Its joysticks and buttons talk over ESP-NOW to a USB dongle in the computer.', alt: 'A black home-made game controller with two joysticks and coloured buttons' },
  ],
}
