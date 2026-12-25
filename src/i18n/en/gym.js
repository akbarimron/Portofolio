export const gym = {
  home: {
    title: 'I also train calisthenics',
    text: 'The load is my own body. Tuesday is for explosive pulling, Friday for holding positions, and both end with a run.',
    cta: 'Read the calisthenics blog',
    phases: [
      { name: 'Hang', cue: 'Body straight, elbows fully open.' },
      { name: 'Pull', cue: 'As fast and as high as possible.' },
      { name: 'Over', cue: 'The chest is driven over the bar.' },
      { name: 'Lock', cue: 'Press until the elbows are straight on top.' },
    ],
  },
  title: 'Calisthenics',
  intro: 'I train twice a week on the bar, then run. This page is the programme I follow and the reasons behind it.',
  week: {
    title: 'Two days of training, five to recover',
    text: 'Each session takes 65 to 75 minutes, with 48 to 72 hours in between so my elbows and shoulders can recover.',
    rest: 'Rest',
    days: [
      { name: 'Monday', short: 'Mon' },
      { name: 'Tuesday', short: 'Tue', focus: 'Pulls', minutes: '65-75 min' },
      { name: 'Wednesday', short: 'Wed' },
      { name: 'Thursday', short: 'Thu' },
      { name: 'Friday', short: 'Fri', focus: 'Holds', minutes: '65-75 min' },
      { name: 'Saturday', short: 'Sat' },
      { name: 'Sunday', short: 'Sun' },
    ],
  },
  sessions: [
    {
      title: 'Tuesday: explosive pulls',
      moves: [
        { dose: '4 sets, 3-4 reps', cue: 'Pull fast, drive the chest over the bar, then lock the elbows on top.' },
        { dose: '4 sets, 6-8 reps', cue: 'Chest to the bar, down to a full hang, no swinging legs.' },
        { dose: '4 sets, 8-10 reps', cue: 'Lower until the bottom of the chest touches the bar, then press up quickly.' },
        { name: 'Explosive push-up', dose: '3 sets, 10-12 reps', cue: 'Hands on blocks for a deeper dip, then off the blocks on the way up.' },
        { dose: '3 sets, 8-10 reps', cue: 'Raise the legs slowly until the toes touch the bar.' },
        { name: 'Zone 2 run', dose: '25 minutes, 130-145 bpm', big: '25 min', cue: 'A pace at which I can still hold a conversation.' },
        { dose: '2 sets, 45-60 seconds', big: '2 × 45-60 s', cue: 'Hanging still to stretch the back after the run.' },
      ],
    },
    {
      title: 'Friday: holds',
      moves: [
        { dose: '4 sets, 12-15 seconds', big: '4 × 12-15 s', cue: 'Straight arms, shoulders pressed down, hips level with the shoulders.' },
        { dose: '4 sets, 6-8 reps', cue: 'The head travels down in front of the hands, then push the floor away.' },
        { dose: '4 sets, 8-10 reps', cue: 'Squeeze the shoulder blades and hold for one second at the top.' },
        { dose: '3 sets, 8-10 reps', cue: 'Elbows bend to 90 degrees, the body leans slightly forward.' },
        { dose: '3 sets, 15-20 seconds', big: '3 × 15-20 s', cue: 'Knees locked straight, toes pointing forward.' },
        { name: 'Tempo run', dose: '20 minutes', big: '20 min', cue: 'Five minutes to warm up, ten at tempo, then four 30-second strides.' },
      ],
    },
  ],
  why: {
    title: 'Why it runs in this order',
    items: [
      { title: 'Bar first, running later', text: 'A muscle-up needs fresh muscles. If I run first, my form falls apart and the shoulders pay for it.' },
      { title: 'Two full sessions are enough', text: 'Elbow tendons recover more slowly than muscles, so I keep it to two sessions a week to stay clear of elbow pain.' },
      { title: 'Water before the run', text: 'Before running I drink 300 to 500 ml of water with a pinch of salt to avoid cramps.' },
    ],
  },
  ibaf: {
    title: 'From the bar to UKM IBAF',
    text: 'IBAF (Ideal Body and Fitness) is the student fitness club at UPI. I was Vice Chair from June 2025 to June 2026, helped build its website, and filmed the Expo 2026 video.',
    video: { label: 'Watch the IBAF UPI Expo 2026 video' },
    photos: [
      { title: 'After training together in the gym' },
      { title: 'Briefing before an outdoor session' },
      { title: 'IBAF members in front of the sports building' },
    ],
    works: [
      { title: 'A calisthenics poster I made, with my own photo' },
      { title: 'Calisknow, a UI design for a calisthenics training app' },
    ],
  },
}
