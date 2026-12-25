// Penimpa bahasa Inggris untuk data/voyage.js dan data/credits.js
export const credits = [
  { what: 'Corals, trees, bushes, and rocks', license: 'CC BY 4.0, merged and compressed' },
  { what: 'Fish' },
  { what: 'Base of the ship hull and the stilt houses' },
  { what: 'Intro video music, "The Great"', license: 'CC BY 3.0, cut to 45 seconds' },
  { what: 'Sea sounds in the intro video', by: 'Freesound, via Tidewater' },
  { what: 'Outfit typeface' },
]
export const voyage = {
  objects: [
    { label: 'Games', text: 'The research vessel from Aragonica Expedition, a 3D game for classrooms.' },
    { label: 'IoT', text: 'The ESP32 controller that steers the ship.' },
    { label: 'AI', text: 'The AI Tools notes in my Obsidian vault, with their real links.' },
    { label: 'Calisthenics', text: 'Muscle-ups on Tuesday, front lever on Friday.' },
  ],
  signs: [
    { text: 'One class boards one research vessel. The teacher brings a laptop, a projector, and a single controller.', note: '1st place, Learning Innovation, IMPACT 2026' },
    { title: 'Coastal village', text: 'The island has a lighthouse, brightly painted stilt houses, and fishing boats moored along the jetty.' },
    { title: 'The wheelhouse', text: 'Students turn the helm and drop the anchor from the controller. Sonar and chart light up on the screens in front.' },
    { title: 'A bleached reef', text: 'Underwater, students scan the pH, plant seagrass, then switch on the Biorock frame. The corals slowly get their colour back.' },
    { title: 'Molecule lab', text: 'Calcium and carbonate ions settle into CaCO₃, the material of coral skeletons. This is where VSEPR and Henry’s law come in.' },
  ],
  stick: {
    title: 'We built the controller ourselves',
    text: 'A 3D printed shell with an ESP32 inside. It talks straight to a USB dongle on the teacher’s laptop, so it works in classrooms without internet.',
    parts: ['ESP32-WROOM-32D', 'Two joysticks and eight buttons', '18650 battery with a TP4056 charger', 'ESP-NOW 2.4 GHz to a USB dongle'],
  },
}
