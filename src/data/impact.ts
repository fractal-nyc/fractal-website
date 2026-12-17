// A dated, public snapshot. Keep only aggregate counts and public sources here.
export const snapshotDate = "2026-12-01";

export const enrollment = {
  accelerator: {
    year: 2026,
    cohorts: [
      { month: "July", seats: 25 },
      { month: "September", seats: 23 },
      { month: "November", seats: 29 },
    ],
    repeatSeats: 10,
  },
  bootcamp: {
    period: "summer 2024 through spring 2026",
    rosterCounts: [13, 9, 5, 14, 21, 16],
    estimatedEnrollments: 90,
  },
  story: "https://andrewjrose.substack.com/p/how-harrison-3xed-his-income-in-7",
} as const;

export const university = {
  period: "May 2025",
  semesters: 5,
  studentsAtLeast: 1_000,
  classesTaughtAtLeast: 100,
  instructors: 62,
  source: "https://prigoose.substack.com/p/how-to-start-a-university",
  archive: "https://fractaluniversity.substack.com/archive",
  catalogNote: "Listings include partner courses, clubs, intensives, series and canceled classes.",
} as const;

export const catalog = [
  { term: "Fall 2023", listings: 4 },
  { term: "Spring 2024", listings: 27 },
  { term: "Summer 2024", listings: 30 },
  { term: "Fall 2024", listings: 37 },
  { term: "Spring 2025", listings: 25 },
  { term: "Summer 2025", listings: 25 },
  { term: "Fall 2025", listings: 17 },
  { term: "Winter 2026", listings: 17 },
  { term: "Spring 2026", listings: 16 },
  { term: "Summer 2026", listings: 24 },
  { term: "Fall 2026", listings: 19 },
] as const;

export const campus = {
  calendarStart: "April 2024",
  through: "September 3, 2026",
  listingsWithSignups: 391,
  periods: [
    { period: "Apr–Dec 2024", events: 143, registrations: 2_686 },
    { period: "2025", events: 219, registrations: 6_259 },
    { period: "Jan–Sep 3, 2026", events: 212, registrations: 3_632 },
  ],
  membersSince: "June 2024",
  payingMembersAtLeast: 147,
  membershipNote: "This count excludes day passes and memberships from our earlier billing system.",
  sisterCampuses: {
    boston: "https://fractal.boston/",
    geneva: "https://fractalgva.ch/",
  },
  accelerator: "https://fractalnyc.substack.com/p/announcing-the-fractal-campus-accelerator",
} as const;

export const gatherings = {
  dinners: {
    year: 2022,
    estimate: 50,
    source: "https://tweets.malcolmocean.com/threads/first-follower-dinner-parties/",
  },
  merlinsPlace: {
    period: "May 2023–April 2024",
    eventsAtLeast: 250,
    source: "https://supernuclear.substack.com/p/case-study-merlins-place",
  },
  // Start both invitation sources after the first year of Merlin’s Place.
  invitationsSince: "May 2024",
  excludedAprilListings: 3,
  // Additional Fractal invitations after screening for likely calendar matches.
  partifulByYear: { 2024: 47, 2025: 47, 2026: 7 },
} as const;

export const projects = [
  {
    name: "Maximum New York",
    story: "Daniel Golliher announced the school at a Fractal Sunday dinner and taught its first class in our living room.",
    source: "https://www.maximumnewyork.com/about",
  },
  {
    name: "Close Reading NYC",
    story: "Elena Navarrete’s Fractal University class grew into an independent reading community.",
    source: "https://closereadingnyc.substack.com/p/what-i-learned-at-fractal",
  },
  {
    name: "Merlin’s Place",
    story: "Three residents who met through Fractal started a home together. It hosted some of Fractal University’s first classes.",
    source: gatherings.merlinsPlace.source,
  },
] as const;

export const housing = {
  originalBuildingResidentsAtLeast: 40,
  spinOffHouses: 10,
} as const;
