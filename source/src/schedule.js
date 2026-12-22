// VK 5.0 schedule (from "VK5_Overall_Schedule_Updated_3.pdf", 13 to 17 Jan 2027) and the crowd figures used for the day runs.
// Times are minutes from midnight. `zone` is where the event happens in the model; `expect` is the estimate of people there
// (an assumption, see ASSUMPTIONS). Change a number here and rebuild to see the day run with it.
const T = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const E = (s, e, name, venue, zone, track, o = {}) => Object.assign({ s: T(s), e: T(e), name, venue, zone, track, star: false, pub: true, expect: 0 }, o);

// zones: outside = Freedom Park outside the dome (in front of the Main Entry); food = Terapanthi Bhavan (off the model);
// exhibition = Exhibition Khand (VK Exhibition and the visitor route); rtc = Round Table Conf. (the Session Hall of the earlier layout); multi = Multipurpose Room;
// sahebji = Sahebji Khand; podcast = Podcast Room 1; podcast2 = Podcast Room 2; msk = Main Sabha Khand; gg = GG Khand
export const DAYS = [
  {
    n: 1, peak: 'about 1,620 at 10:30 AM, after Navkarsi, when the inauguration crowd comes back in', date: 'Wednesday, 13 January 2027', short: 'Wed 13 Jan', visitors: 2800,
    events: [
      E('7:00', '8:00', 'Vargoda', 'From Gandhinagar Sangh to Freedom Park', 'outside', 'TS', { expect: 800 }),
      E('8:00', '9:00', 'Inauguration', 'MSK (Mukhya Sabha Khand)', 'msk', 'All', { star: true, expect: 1300, panel: 15, inau: true }),
      E('8:30', '9:30', 'Navkarsi', 'Terapanthi Bhavan (200 m away)', 'food', 'All', { expect: 900, meal: true, before: true }),
      E('9:00', '21:00', 'Exhibition of VK & TS', 'Exhibition Khand', 'exhibition', 'VK & TS', { open: true }),
      E('10:30', '12:00', 'Tattva Samvad · Inaugural Session', 'RTC (Round Table Conference)', 'rtc', 'TS', { star: true, expect: 200 }),
      E('12:15', '13:30', 'Lunch', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('14:00', '17:00', 'Tattva Samvad · Parallel Sessions', 'Multipurpose Room', 'multi', 'TS', { expect: 120 }),
      E('15:00', '17:00', 'Governance Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { star: true, expect: 200, panel: 12 }),
      E('17:15', '18:00', 'Chouvihar (pre-sunset dinner)', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('19:00', '20:30', 'Governance Closed Door Session', 'Sahebji Khand', 'sahebji', 'VK', { star: true, pub: false, expect: 25, panel: 20 }),
    ],
  },
  {
    n: 2, peak: 'about 1,780 at 6:30 PM, drama audience arriving while the exhibition is still busy', date: 'Thursday, 14 January 2027', short: 'Thu 14 Jan', visitors: 3400,
    events: [
      E('8:30', '9:30', 'Navkarsi', 'Terapanthi Bhavan', 'food', 'All', { expect: 600, meal: true, before: true }),
      E('9:00', '21:00', 'Exhibition of VK & TS', 'Exhibition Khand', 'exhibition', 'VK & TS', { open: true }),
      E('10:00', '12:00', 'AI Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { star: true, expect: 200, panel: 12 }),
      E('10:00', '12:00', 'Tattva Samvad · Parallel Sessions', 'Multipurpose Room', 'multi', 'TS', { expect: 120 }),
      E('12:00', '13:00', 'Lunch', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('13:00', '14:00', 'Dhruv Dialogue · National Security', 'Podcast Room 2', 'podcast2', 'VK', { pub: false, expect: 10, panel: 4 }),
      E('13:00', '18:00', 'Hackathon Competition', 'MSK (Mukhya Sabha Khand)', 'msk', 'VK', { expect: 300 }),
      E('13:30', '14:30', 'Vasudha Dialogue · Culture Podcast', 'Podcast Room 1', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
      E('13:30', '15:30', 'GG Exhibition & GG Research Showcase', '— (shown in the GG Khand)', 'gg', 'TS', { pub: false, expect: 120 }),
      E('14:30', '15:30', 'Dhruv Dialogue · Multilateral', 'Podcast Room 2', 'podcast2', 'VK', { pub: false, expect: 10, panel: 4 }),
      E('15:30', '17:00', 'Tattva Samvad · Closing Session', 'RTC (Round Table Conference) / Multipurpose Room', 'rtc', 'TS', { star: true, expect: 200 }),
      E('16:00', '16:30', 'Dennis Francis Podcast', 'Podcast Room 1', 'podcast', 'VK', { pub: false, expect: 6, panel: 2 }),
      E('16:00', '17:00', 'Dhruv Dialogue · De-Dollarization', 'Podcast Room 2', 'podcast2', 'VK', { pub: false, expect: 10, panel: 4 }),
      E('17:15', '18:00', 'Chouvihar (pre-sunset dinner)', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('18:00', '19:00', 'Vasudha Dialogue · Culture Podcast', 'Podcast Room 1', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
      E('18:30', '21:30', 'Drama Competition', 'MSK (Mukhya Sabha Khand)', 'msk', 'TS', { expect: 700, drama: true }),
      E('19:30', '20:30', 'Vasudha Dialogue · AI Podcast', 'Podcast Room 1', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
    ],
  },
  {
    n: 3, peak: 'about 1,690 at 6:30 PM, drama and the evening podcasts', date: 'Friday, 15 January 2027', short: 'Fri 15 Jan', visitors: 3700,
    events: [
      E('8:30', '9:30', 'Navkarsi', 'Terapanthi Bhavan', 'food', 'All', { expect: 600, meal: true, before: true }),
      E('9:00', '21:00', 'Exhibition of VK & TS', 'Exhibition Khand', 'exhibition', 'VK & TS', { open: true }),
      E('10:00', '12:00', 'Economics Closed Door Session', 'Sahebji Khand', 'sahebji', 'VK', { star: true, pub: false, expect: 25, panel: 20 }),
      E('12:15', '13:45', 'Lunch', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('14:00', '16:00', 'Economics Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { star: true, expect: 200, panel: 12 }),
      E('16:00', '17:00', 'Dhruv Dialogue · Media', 'Multipurpose Room', 'multi', 'VK', { pub: false, expect: 100, panel: 6 }),
      E('17:00', '17:45', 'Chouvihar (pre-sunset dinner)', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('18:00', '19:00', 'Vasudha Dialogue · Business Podcast', 'Podcast Room 1', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
      E('18:00', '19:00', 'Vasudha Dialogue · Environment Podcast', 'Podcast Room 2', 'podcast2', 'VK', { pub: false, expect: 8, panel: 3 }),
      E('18:30', '21:30', 'Drama Competition', 'MSK (Mukhya Sabha Khand)', 'msk', 'TS', { expect: 700, drama: true }),
      E('19:30', '20:30', 'Vasudha Dialogue · Health Podcast', 'Podcast Room 1', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
      E('19:30', '20:30', 'Dhruv Dialogue · Economic Order', 'Podcast Room 2', 'podcast2', 'VK', { pub: false, expect: 10, panel: 4 }),
    ],
  },
  {
    n: 4, peak: 'about 1,990 at 6:30 PM; the Main Sabha Khand drama crowd passes its 864 chairs', date: 'Saturday, 16 January 2027', short: 'Sat 16 Jan', visitors: 4100,
    events: [
      E('8:30', '9:30', 'Navkarsi', 'Terapanthi Bhavan', 'food', 'All', { expect: 700, meal: true, before: true }),
      E('9:00', '21:00', 'Exhibition of VK & TS', 'Exhibition Khand', 'exhibition', 'VK & TS', { open: true }),
      E('11:00', '13:00', 'Legal Session 1', 'RTC (Round Table Conference)', 'rtc', 'VK', { expect: 200, panel: 14 }),
      E('13:00', '14:00', 'Lunch', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('13:00', '14:00', 'Dhruv Dialogue · Russia-India', 'Podcast Room 2', 'podcast2', 'VK', { pub: false, expect: 10, panel: 4 }),
      E('14:00', '16:00', 'Legal Session 2', 'RTC (Round Table Conference)', 'rtc', 'VK', { expect: 200, panel: 14 }),
      E('15:00', '18:00', 'Dhruv Treasure Hunt', 'MSK (Mukhya Sabha Khand)', 'msk', 'VK', { expect: 300 }),
      E('17:00', '17:45', 'Chouvihar (pre-sunset dinner)', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('18:00', '19:00', 'Vasudha Dialogue · Law Podcast', 'Podcast Room 1', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
      E('18:00', '19:00', 'Vasudha Dialogue · Leadership Podcast', 'Podcast Room 2', 'podcast2', 'VK', { pub: false, expect: 8, panel: 3 }),
      E('18:30', '21:30', 'Drama Competition', 'MSK (Mukhya Sabha Khand)', 'msk', 'TS', { expect: 800, drama: true }),
      E('19:30', '20:30', 'Open Door Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { expect: 150, panel: 6 }),
    ],
  },
  {
    n: 5, peak: 'about 1,975 at 5 PM, the closing ceremony (about 1,280 in the Main Sabha Khand)', date: 'Sunday, 17 January 2027', short: 'Sun 17 Jan', visitors: 3600,
    events: [
      E('8:30', '9:30', 'Navkarsi', 'Terapanthi Bhavan', 'food', 'All', { expect: 600, meal: true, before: true }),
      E('9:00', '21:00', 'Exhibition of VK & TS', 'Exhibition Khand', 'exhibition', 'VK & TS', { open: true }),
      E('10:00', '11:00', 'Legal Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { star: true, expect: 200, panel: 10 }),
      E('11:30', '12:30', 'Education Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { star: true, expect: 200, panel: 10 }),
      E('12:30', '14:00', 'Lunch', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('16:00', '17:00', 'Closing Ceremony of VK5 with Gurumurthy', 'MSK (Mukhya Sabha Khand)', 'msk', 'VK', { expect: 1200, panel: 10, closing: true }),
      E('17:15', '18:00', 'Chouvihar (pre-sunset dinner)', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('18:00', '19:00', 'Vasudha Dialogue · Education Podcast', 'Podcast Room 1', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
      E('19:30', '20:30', 'Vasudha Dialogue · IKS Podcast', 'Podcast Room 1', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
    ],
  },
];

export const ZONE_NAMES = {
  outside: 'Outside the dome (Freedom Park)', food: 'Terapanthi Bhavan (off the model)', exhibition: 'VK Exhibition and the visitor route',
  rtc: 'Round Table Conf. (RTC)', multi: 'Multipurpose Room', sahebji: 'Sahebji Khand', podcast: 'Podcast Room 1', podcast2: 'Podcast Room 2', msk: 'Main Sabha Khand', gg: 'GG Khand',
};

export const ASSUMPTIONS = [
  'Busiest hour of a normal day: about 2,000 people inside the dome (your figure). Visitor numbers per day are set so each day peaks near that: the runs peak between about 1,620 and 1,990.',
  'Walk-in visitors per day (besides the session audiences): 2,800 on Wednesday (plus the inauguration crowd), 3,400 Thursday, 3,700 Friday, 4,100 Saturday, 3,600 Sunday. They arrive between 9 am and 8 pm, most around 11 am and 4 to 7 pm, fewer at lunch.',
  'A visitor follows the route of the tour: Registration (queue 3 to 12 minutes), Introduction (10 to 15), the seven domain showcases and the Central Vistara (about an hour), Dhruv Khel, Nyay Setu, Media Lounge, along the corridors, through the Tatva Samvad Gate to the GG Khand, a look into the Main Sabha Khand, the Way to Tunnel, the Tunnel and the Mountain Area, then out by the 15 ft exit corridor. About 2 to 2½ hours in all.',
  'Day 1: the Vargoda (800, 7 to 8) gathers in the road in front of the Main Entry, then walks in with the others for the Inauguration in the Main Sabha Khand (8 to 9). I took about 1,300 for it (about 730 chairs shown, the rest standing; the 22 Dec drawing shows no chairs in the hall). About 70% go to Navkarsi at Terapanthi Bhavan afterwards, by the back gate, and come back the same way.',
  'Navkarsi on Days 2 to 5 (8:30 to 9:30) is before the dome opens: about 600 to 700 people go to Terapanthi Bhavan straight from the road and come in after.',
  'Sessions in the Round Table Conf. (RTC): about 200 people, panelists not counted. The room is drawn with 160 chairs and a U-shaped table for 10, so some stand or more chairs are needed.',
  'Drama competition (6:30 to 9:30 PM): 700 on Thursday and Friday, 800 on Saturday, mostly families coming straight to the Main Sabha Khand along the exit corridor and the plantation strip. Closing ceremony: about 1,200 (about 730 chairs shown, the rest standing). Hackathon and Dhruv Treasure Hunt: 300 participants each, in the Main Sabha Khand.',
  'Podcast Rooms: Vasudha Dialogues, Dennis Francis podcast and Dhruv Dialogues are not public. Each has the host, guests and crew (6 to 10 people) in its own room, as your schedule says (Room 1 or Room 2). Dhruv Dialogue · Media is in the Multipurpose Room with about 100 invited.',
  'Tattva Samvad scholars: 120, present on Days 1 and 2 for their sessions. Closed-door sessions: about 25.',
  'Panelists and VIPs arrive 45 to 60 minutes before their session, wait and eat in the VIP Lounge and Dining, and leave after.',
  'Everyone else goes out to Terapanthi Bhavan for meals by the back gate at the washroom end of the 11 ft corridor, and comes back in the same way (your note). About two thirds of the people inside at a meal time go; the rest keep walking the exhibition.',
  'Staff and volunteers: about 150, at their posts from 7 am to 9:45 pm, eating in two shifts by the back gate. Security at night: 10.',
  'Sadhu ji and Sadhvi ji (about 25) stay in their Khands through the day; with Sahebji (★) sessions, Sahebji and a small group go to the venue.',
];

export const QUESTIONS = [
  'Day 2, GG Exhibition & GG Research Showcase has no venue and is not marked public. I put it in the GG Khand. Where should it be?',
  'Day 4, Dhruv Treasure Hunt (3 to 6 PM) is in the Main Sabha Khand on your schedule. Is it played inside that hall, or do the teams walk through the whole dome?',
  'Day 1, Inauguration is now in the Main Sabha Khand: is about 1,300 people (about 730 chairs shown) about right, or do you expect fewer?',
  'Do people coming back from meals re-enter by the back gate, or go round to the Main Entry and Registration?',
  'Drama competition audiences: do they come in through Registration and the exhibition, or straight to the Main Sabha Khand?',
  'Do the Sadhu ji and Sadhvi ji stay in the dome overnight, or only during the day?',
  'The 22 Dec drawing shows no chairs in the Main Sabha Khand. How many chairs, and in what layout?',
];
