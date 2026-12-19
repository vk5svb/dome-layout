// VK 5.0 schedule (from "VK5_Overall_Schedule_Corrected.pdf", 13 to 17 Jan 2027) and the crowd figures used for the day runs.
// Times are minutes from midnight. `zone` is where the event happens in the model; `expect` is the estimate of people there
// (an assumption, see ASSUMPTIONS). Change a number here and rebuild to see the day run with it.
const T = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const E = (s, e, name, venue, zone, track, o = {}) => Object.assign({ s: T(s), e: T(e), name, venue, zone, track, star: false, pub: true, expect: 0 }, o);

// zones: outside = Freedom Park outside the dome (in front of the Main Entry); food = Terapanthi Bhavan (off the model);
// exhibition = Exhibition Khand (VK Exhibition and the visitor route); rtc = Session Hall; multi = Multipurpose Room;
// sahebji = Sahebji Khand; podcast = Podcast Rooms; msk = Main Sabha Khand; gg = GG Khand
export const DAYS = [
  {
    n: 1, peak: 'about 1,730 at 10:30 AM, after Navkarsi, when the inauguration crowd comes in', date: 'Wednesday, 13 January 2027', short: 'Wed 13 Jan', visitors: 2200,
    events: [
      E('7:30', '8:00', 'Vargoda', 'From Kalpataru to Freedom Park', 'outside', 'TS', { expect: 800 }),
      E('8:00', '9:00', 'Inauguration', 'Freedom Park, Outside the Dome', 'outside', 'All', { star: true, expect: 1500 }),
      E('9:00', '10:00', 'Navkarsi', 'Terapanthi Bhavan (200 m away)', 'food', 'All', { expect: 900, meal: true }),
      E('9:00', '21:00', 'Exhibition of VK & TS', 'Exhibition Khand', 'exhibition', 'VK & TS', { open: true }),
      E('10:30', '12:00', 'Tattva Samvad · Inaugural Session', 'RTD', 'rtc', 'TS', { star: true, expect: 200 }),
      E('12:15', '13:30', 'Lunch', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('14:00', '17:00', 'Tattva Samvad · Parallel Sessions', 'Multipurpose Room', 'multi', 'TS', { expect: 120 }),
      E('15:00', '17:00', 'Governance Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { star: true, expect: 200, panel: 12 }),
      E('17:15', '18:00', 'Chouvihar (pre-sunset dinner)', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('19:00', '20:30', 'Governance Closed Door Session', 'Sahebji Khand', 'sahebji', 'VK', { star: true, pub: false, expect: 25, panel: 20 }),
      E('19:00', '21:00', 'Vasudha Dialogues · Podcast', 'Podcast Room', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
    ],
  },
  {
    n: 2, peak: 'about 1,810 at 6:30 PM, drama audience arriving while the exhibition is still busy', date: 'Thursday, 14 January 2027', short: 'Thu 14 Jan', visitors: 3000,
    events: [
      E('8:30', '9:30', 'Navkarsi', 'Terapanthi Bhavan', 'food', 'All', { meal: true, before: true }),
      E('9:00', '21:00', 'Exhibition of VK & TS', 'Exhibition Khand', 'exhibition', 'VK & TS', { open: true }),
      E('10:00', '12:00', 'AI Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { star: true, expect: 200, panel: 12 }),
      E('10:00', '12:00', 'Tattva Samvad · Parallel Sessions', 'Multipurpose Room', 'multi', 'TS', { expect: 120 }),
      E('12:00', '13:00', 'Lunch', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('13:00', '18:00', 'Hackathon Competition', 'MSK (Mukhya Sabha Khand)', 'msk', 'VK', { expect: 300 }),
      E('13:30', '15:30', 'GG Exhibition & GG Research Showcase', '— (shown in the GG Khand)', 'gg', 'TS', { pub: false, expect: 120 }),
      E('15:30', '17:00', 'Tattva Samvad · Closing Session', 'RTC (Round Table Conference) / Multipurpose Room', 'rtc', 'TS', { star: true, expect: 200 }),
      E('17:15', '18:00', 'Chouvihar (pre-sunset dinner)', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('18:30', '20:30', 'Drama Competition', 'MSK (Mukhya Sabha Khand)', 'msk', 'TS', { expect: 700, drama: true }),
      E('19:00', '21:00', 'Vasudha Dialogues · Podcast', 'Podcast Room', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
    ],
  },
  {
    n: 3, peak: 'about 1,830 at 7 PM, drama and Dhruv Dialogue', date: 'Friday, 15 January 2027', short: 'Fri 15 Jan', visitors: 3200,
    events: [
      E('8:30', '9:30', 'Navkarsi', 'Terapanthi Bhavan', 'food', 'All', { meal: true, before: true }),
      E('9:00', '21:00', 'Exhibition of VK & TS', 'Exhibition Khand', 'exhibition', 'VK & TS', { open: true }),
      E('10:00', '12:00', 'Economics Closed Door Session', 'Sahebji Khand', 'sahebji', 'VK', { star: true, pub: false, expect: 25, panel: 20 }),
      E('12:15', '13:45', 'Lunch', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('14:00', '16:00', 'Economics Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { star: true, expect: 200, panel: 12 }),
      E('17:00', '17:45', 'Chouvihar (pre-sunset dinner)', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('18:30', '20:30', 'Drama Competition', 'MSK (Mukhya Sabha Khand)', 'msk', 'TS', { expect: 700, drama: true }),
      E('18:30', '20:30', 'Dhruv Dialogue', 'Multipurpose Room', 'multi', 'VK', { pub: false, expect: 100, panel: 6 }),
      E('19:00', '21:00', 'Vasudha Dialogues · Podcast', 'Podcast Room', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
      E('19:30', '20:30', 'Open Door Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { expect: 150, panel: 6 }),
    ],
  },
  {
    n: 4, peak: 'about 2,120 at 6:30 PM; the Main Sabha Khand passes its 864 chairs', date: 'Saturday, 16 January 2027', short: 'Sat 16 Jan', visitors: 4000,
    events: [
      E('8:30', '9:30', 'Navkarsi', 'Terapanthi Bhavan', 'food', 'All', { meal: true, before: true }),
      E('9:00', '21:00', 'Exhibition of VK & TS', 'Exhibition Khand', 'exhibition', 'VK & TS', { open: true }),
      E('11:00', '13:00', 'Legal Session 1', 'RTC (Round Table Conference)', 'rtc', 'VK', { expect: 200, panel: 14 }),
      E('13:00', '14:00', 'Lunch', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('14:00', '16:00', 'Legal Session 2', 'RTC (Round Table Conference)', 'rtc', 'VK', { expect: 200, panel: 14 }),
      E('17:00', '17:45', 'Chouvihar (pre-sunset dinner)', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('18:30', '20:30', 'Drama Competition', 'MSK (Mukhya Sabha Khand)', 'msk', 'TS', { expect: 800, drama: true }),
      E('18:30', '20:30', 'Dhruv Dialogue', 'Multipurpose Room', 'multi', 'VK', { pub: false, expect: 100, panel: 6 }),
      E('19:00', '21:00', 'Vasudha Dialogues · Podcast', 'Podcast Room', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
      E('19:30', '20:30', 'Open Door Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { expect: 150, panel: 6 }),
    ],
  },
  {
    n: 5, peak: 'about 2,110 at 5 PM, the closing ceremony (about 1,270 in the Main Sabha Khand)', date: 'Sunday, 17 January 2027', short: 'Sun 17 Jan', visitors: 3600,
    events: [
      E('8:30', '9:30', 'Navkarsi', 'Terapanthi Bhavan', 'food', 'All', { meal: true, before: true }),
      E('9:00', '21:00', 'Exhibition of VK & TS', 'Exhibition Khand', 'exhibition', 'VK & TS', { open: true }),
      E('10:00', '11:00', 'Legal Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { star: true, expect: 200, panel: 10 }),
      E('11:30', '12:30', 'Education Session', 'RTC (Round Table Conference)', 'rtc', 'VK', { star: true, expect: 200, panel: 10 }),
      E('12:30', '14:00', 'Lunch', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('16:00', '17:00', 'Closing Ceremony of VK5 with Gurumurthy', 'MSK (Mukhya Sabha Khand)', 'msk', 'VK', { expect: 1200, panel: 10, closing: true }),
      E('17:15', '18:00', 'Chouvihar (pre-sunset dinner)', 'Terapanthi Bhavan', 'food', 'All', { meal: true }),
      E('19:00', '21:00', 'Vasudha Dialogues · Podcast', 'Podcast Room', 'podcast', 'VK', { pub: false, expect: 8, panel: 3 }),
    ],
  },
];

export const ZONE_NAMES = {
  outside: 'Outside the dome (Freedom Park)', food: 'Terapanthi Bhavan (off the model)', exhibition: 'VK Exhibition and the visitor route',
  rtc: 'Session Hall (RTC)', multi: 'Multipurpose Room', sahebji: 'Sahebji Khand', podcast: 'Podcast Rooms', msk: 'Main Sabha Khand', gg: 'GG Khand',
};

export const ASSUMPTIONS = [
  'Busiest hour of a normal day: about 2,000 people inside the dome (your figure). Visitor numbers per day are set so each day peaks near that: the runs peak between about 1,730 and 2,120.',
  'Walk-in visitors per day (besides the session audiences): 2,200 on Wednesday (plus the inauguration crowd coming in), 3,000 Thursday, 3,200 Friday, 4,000 Saturday, 3,600 Sunday. They arrive between 9 am and 8 pm, most around 11 am and 4 to 7 pm, fewer at lunch.',
  'A visitor follows the route of the tour: Registration (queue 3 to 12 minutes), Introduction (10 to 15), the seven domain showcases and the Central Vistara (about an hour), Dhruv Khel, Nyay Setu, Media Lounge, the GG Khand, a look into the Main Sabha Khand, the Tunnel and the Mountain Area, then out by the exit corridor. About 2 to 2½ hours in all.',
  'Sessions in the Session Hall (RTC): about 200 people, panelists not counted. The hall is drawn with 90 chairs and the table for 12, so most stand or more chairs are needed.',
  'Drama competition: 700 on Thursday and Friday, 800 on Saturday, mostly families coming straight to the Main Sabha Khand by the hall side of the exit corridor. Closing ceremony: about 1,200 (864 chairs drawn, the rest standing).',
  'Tattva Samvad scholars: 120, present on Days 1 and 2 for their sessions. Hackathon: 300 participants. Closed-door sessions: about 25. Podcast: host, guest and crew, about 8.',
  'Panelists and VIPs arrive 45 to 60 minutes before their session, wait and eat in the VIP Lounge and Dining, and leave after.',
  'Everyone else goes out to Terapanthi Bhavan for meals by the back gate at the washroom end of the 11 ft corridor, and comes back in the same way (your note). About two thirds of the people inside at a meal time go; the rest keep walking the exhibition.',
  'Navkarsi on Days 2 to 5 (8:30 to 9:30) is before the dome opens, so people go to Terapanthi Bhavan straight from outside.',
  'Day 1: the Vargoda (800) and the Inauguration (1,500) are outside the dome, in front of the Main Entry. After Navkarsi most come in from about 10 am.',
  'Staff and volunteers: about 150, at their posts from 7 am to 9:45 pm, eating in two shifts by the back gate. Security at night: 10.',
  'Sadhu ji and Sadhvi ji (about 25) stay in their Khands through the day; with Sahebji (★) sessions, Sahebji and a small group go to the venue.',
];

export const QUESTIONS = [
  'Day 1, 10:30 Tattva Samvad Inaugural Session: the venue reads “RTD”. I took it as the RTC (Session Hall). Is that right?',
  'RTC (Round Table Conference): I took it as the Session Hall, with the long table. Is the RTC a different room?',
  'Day 2, GG Exhibition & GG Research Showcase has no venue. I put it in the GG Khand. Where should it be?',
  'Do people coming back from lunch re-enter by the back gate, or go round to the Main Entry and Registration?',
  'Drama competition audiences: do they come in through Registration and the exhibition, or straight to the Main Sabha Khand?',
  'Do the Sadhu ji and Sadhvi ji stay in the dome overnight, or only during the day?',
];
