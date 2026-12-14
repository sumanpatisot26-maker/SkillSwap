import type {
  Booking,
  CityLocation,
  CreateOfferInput,
  EngineResult,
  LedgerEntry,
  Member,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  SlotStatus,
  TimeSlot,
  WalletSummary,
} from '../types/skillswap';

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const STORAGE_KEY = 'skillswap_state_v1';
export const THEME_STORAGE_KEY = 'skillswap_theme_v1';
export const LOCATION_STORAGE_KEY = 'skillswap_location_v1';
export const STATE_VERSION = 1;

export const LOCATIONS: CityLocation[] = [
  'Pune',
  'Bengaluru',
  'Mumbai',
  'Delhi NCR',
  'Hyderabad',
  'Chennai',
];

export const CATEGORIES: SkillCategory[] = [
  'Programming',
  'Design',
  'Languages',
  'Music',
  'Academics',
  'Data & AI',
];

export const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

const MIN_MS = 60 * 1000;
const HOUR_MS = 60 * MIN_MS;
const DAY_MS = 24 * HOUR_MS;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Generates initial demo state with timestamps relative to `now`.
 * Every balance strictly equals STARTING_CREDITS (10) + sum of ledger entries.
 */
export function createInitialState(now: number = Date.now()): SkillSwapState {
  const members: Member[] = [
    {
      id: 'm-aarav',
      name: 'Aarav Sharma',
      role: 'CS Undergrad & Guitar Enthusiast',
      location: 'Pune',
      bio: 'Clean learner account with 10 starting credits ready to explore and book skills.',
      avatarColor: 'from-violet-600 to-indigo-600',
      initials: 'AS',
    },
    {
      id: 'm-meera',
      name: 'Meera Nair',
      role: 'Frontend & AI Builder',
      location: 'Bengaluru',
      bio: 'Active learner with 2 pre-seeded sessions (4 credits left) for testing completion, late cancellation, and credit limits.',
      avatarColor: 'from-fuchsia-600 to-purple-600',
      initials: 'MN',
    },
    {
      id: 'm-kabir',
      name: 'Kabir Mehta',
      role: 'Audio Engineer & Math Tutor',
      location: 'Mumbai',
      bio: 'Holds 3 active bookings (6 credits left) to demonstrate the 3-active-booking limit.',
      avatarColor: 'from-cyan-500 to-blue-600',
      initials: 'KM',
    },
    {
      id: 'm-rohan',
      name: 'Rohan Verma',
      role: 'Senior Systems & Backend Mentor',
      location: 'Delhi NCR',
      bio: 'Mentors TypeScript, SQL, and System Design; hosts Meera’s two pre-seeded sessions.',
      avatarColor: 'from-emerald-500 to-teal-600',
      initials: 'RV',
    },
    {
      id: 'm-priya',
      name: 'Priya Kulkarni',
      role: 'Product Designer & Polyglot',
      location: 'Hyderabad',
      bio: 'Mentors Figma, Mobile UX, and Spanish; includes a Fully Booked offer.',
      avatarColor: 'from-amber-500 to-orange-600',
      initials: 'PK',
    },
    {
      id: 'm-vikram',
      name: 'Vikram Joshi',
      role: 'Full-Stack Web & Next.js Mentor',
      location: 'Pune',
      bio: 'Helps students ship responsive React & Next.js web apps with clean REST APIs.',
      avatarColor: 'from-indigo-500 to-violet-600',
      initials: 'VJ',
    },
    {
      id: 'm-ananya',
      name: 'Ananya Iyer',
      role: 'ML Engineer & Data Visualization Mentor',
      location: 'Bengaluru',
      bio: 'Guides learners through PyTorch, scikit-learn, and interactive analytics dashboards.',
      avatarColor: 'from-cyan-600 to-teal-600',
      initials: 'AI',
    },
    {
      id: 'm-neha',
      name: 'Neha Deshmukh',
      role: 'Visual & Brand Design Lead',
      location: 'Mumbai',
      bio: 'Coaches typography, motion prototypes, and portfolio case studies.',
      avatarColor: 'from-pink-500 to-rose-600',
      initials: 'ND',
    },
    {
      id: 'm-ishaan',
      name: 'Ishaan Kapoor',
      role: 'Cloud & DevOps Specialist',
      location: 'Delhi NCR',
      bio: 'Mentors Docker, GitHub Actions CI/CD, and cloud deployments.',
      avatarColor: 'from-violet-500 to-purple-700',
      initials: 'IK',
    },
    {
      id: 'm-siddharth',
      name: 'Siddharth Rao',
      role: 'Algorithms & Competitive Math Mentor',
      location: 'Hyderabad',
      bio: 'Breaks down dynamic programming, combinatorics, and interview problem solving.',
      avatarColor: 'from-amber-600 to-orange-700',
      initials: 'SR',
    },
    {
      id: 'm-kavya',
      name: 'Kavya Menon',
      role: 'Communication & Technical Writing Coach',
      location: 'Chennai',
      bio: 'Helps students master technical interviews, storytelling, and confident presentations.',
      avatarColor: 'from-emerald-500 to-cyan-600',
      initials: 'KM',
    },
    {
      id: 'm-tanvi',
      name: 'Tanvi Deshpande',
      role: 'Accessibility & Frontend Engineer',
      location: 'Pune',
      bio: 'Coaches semantic HTML, ARIA patterns, and keyboard-first React interfaces.',
      avatarColor: 'from-violet-500 to-fuchsia-600',
      initials: 'TD',
    },
    {
      id: 'm-omkar',
      name: 'Omkar Kulkarni',
      role: 'Node.js & Security Engineer',
      location: 'Pune',
      bio: 'Mentors Express/Fastify APIs, JWT auth flows, and clean PostgreSQL schemas.',
      avatarColor: 'from-indigo-600 to-cyan-600',
      initials: 'OK',
    },
    {
      id: 'm-karthik',
      name: 'Karthik Subramanian',
      role: 'Cloud Native & Kubernetes Architect',
      location: 'Bengaluru',
      bio: 'Helps builders deploy resilient microservices, containers, and observability stacks.',
      avatarColor: 'from-sky-600 to-indigo-700',
      initials: 'KS',
    },
    {
      id: 'm-divya',
      name: 'Divya Shetty',
      role: 'Product Analytics & Growth Lead',
      location: 'Bengaluru',
      bio: 'Teaches cohort analysis, funnel SQL queries, and A/B experiment design.',
      avatarColor: 'from-emerald-500 to-teal-600',
      initials: 'DS',
    },
    {
      id: 'm-rhea',
      name: 'Rhea Merchant',
      role: 'Motion & Interaction Designer',
      location: 'Mumbai',
      bio: 'Guides Figma smart-animate prototypes and microinteraction craft.',
      avatarColor: 'from-rose-500 to-pink-600',
      initials: 'RM',
    },
    {
      id: 'm-arjun',
      name: 'Arjun Parekh',
      role: 'Quantitative Finance & Modeling Tutor',
      location: 'Mumbai',
      bio: 'Simplifies financial modeling, probability, and spreadsheet automation.',
      avatarColor: 'from-amber-500 to-yellow-600',
      initials: 'AP',
    },
    {
      id: 'm-nandini',
      name: 'Nandini Verma',
      role: 'GenAI & RAG Systems Researcher',
      location: 'Delhi NCR',
      bio: 'Coaches vector retrieval pipelines, embeddings, and LLM evaluation.',
      avatarColor: 'from-purple-600 to-violet-700',
      initials: 'NV',
    },
    {
      id: 'm-yash',
      name: 'Yash Malhotra',
      role: 'Fingerstyle Guitarist & Producer',
      location: 'Delhi NCR',
      bio: 'Teaches acoustic fingerpicking, chord voicings, and home recording basics.',
      avatarColor: 'from-orange-500 to-rose-600',
      initials: 'YM',
    },
    {
      id: 'm-harsha',
      name: 'Harsha Vardhan',
      role: 'Java Spring Boot & Backend Mentor',
      location: 'Hyderabad',
      bio: 'Mentors Spring Boot APIs, JPA optimization, and clean OOP design.',
      avatarColor: 'from-blue-600 to-indigo-700',
      initials: 'HV',
    },
    {
      id: 'm-swathi',
      name: 'Swathi Reddy',
      role: 'German Language & Study-Abroad Coach',
      location: 'Hyderabad',
      bio: 'Helps students build A1 conversational fluency and pronunciation.',
      avatarColor: 'from-teal-500 to-emerald-600',
      initials: 'SR',
    },
    {
      id: 'm-pranav',
      name: 'Pranav Krishnan',
      role: 'Keyboardist & Music Arrangement Mentor',
      location: 'Chennai',
      bio: 'Blends contemporary chord harmony with Carnatic melodic phrasing.',
      avatarColor: 'from-violet-600 to-cyan-600',
      initials: 'PK',
    },
    {
      id: 'm-lakshmi',
      name: 'Lakshmi Narayanan',
      role: 'Deep Learning & Vision Engineer',
      location: 'Chennai',
      bio: 'Teaches CNNs, image classification, and PyTorch training workflows.',
      avatarColor: 'from-fuchsia-600 to-indigo-600',
      initials: 'LN',
    },
    {
      id: 'm-shruti',
      name: 'Shruti Natarajan',
      role: 'UX Researcher & Design Strategist',
      location: 'Chennai',
      bio: 'Coaches user interviews, usability testing, and research synthesis.',
      avatarColor: 'from-pink-500 to-violet-600',
      initials: 'SN',
    },
    {
      id: 'm-ved',
      name: 'Ved Kapoor',
      role: 'Cloud DevOps & Backend Mentor',
      location: 'Pune',
      bio: 'Teaches Docker, Kubernetes fundamentals, and scalable API deployment workflows.',
      avatarColor: 'from-amber-500 to-violet-600',
      initials: 'VK',
    },
  ];

  // Shared future slot (next day rounded to next hour) for testing overlapping booking block
  const baseHour = Math.ceil(now / HOUR_MS) * HOUR_MS;
  const sharedSlotStart = baseHour + 24 * HOUR_MS;

  // Pre-seeded bookings
  // 1. Meera's Booking A: started 30 minutes ago (cost 3, 60 min) with Rohan -> testable for Mentor completion + Learner rating
  const meeraBookingAStart = now - 30 * MIN_MS;
  const meeraBookingAEnd = meeraBookingAStart + 60 * MIN_MS;

  // 2. Meera's Booking B: starts 1 hour from now (cost 3, 60 min) with Rohan -> testable for <2h 50% refund (1 credit) & blocked early completion
  const meeraBookingBStart = now + 60 * MIN_MS;
  const meeraBookingBEnd = meeraBookingBStart + 60 * MIN_MS;

  // 3-5. Kabir's 3 active bookings totaling 4 credits (2 + 1 + 1 = 4 -> 6 credits remaining)
  const kabirBooking1Start = baseHour + 50 * HOUR_MS;
  const kabirBooking1End = kabirBooking1Start + 60 * MIN_MS;

  const kabirBooking2Start = baseHour + 76 * HOUR_MS;
  const kabirBooking2End = kabirBooking2Start + 30 * MIN_MS;

  const kabirBooking3Start = baseHour + 102 * HOUR_MS;
  const kabirBooking3End = kabirBooking3Start + 30 * MIN_MS;

  const offers: SkillOffer[] = [
    {
      id: 'off-1',
      title: 'TypeScript & React State Architecture',
      description: 'Master clean state modeling, custom hooks, and predictable reducer patterns in TypeScript.',
      mentorId: 'm-rohan',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      averageRating: 4.9,
      ratingCount: 12,
      createdAt: now - 10 * DAY_MS,
      slots: [
        {
          id: 'slot-101',
          startTime: meeraBookingAStart,
          endTime: meeraBookingAEnd,
          bookedByBookingId: 'BK-1001',
        },
        {
          id: 'slot-102',
          startTime: sharedSlotStart,
          endTime: sharedSlotStart + 60 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-103',
          startTime: now + 5 * HOUR_MS,
          endTime: now + 6 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-104',
          startTime: baseHour + 72 * HOUR_MS,
          endTime: baseHour + 73 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-2',
      title: 'SQL Query Optimization & Indexing',
      description: 'Learn EXPLAIN plans, composite indexes, and query tuning for fast relational backends.',
      mentorId: 'm-rohan',
      category: 'Data & AI',
      level: 'Advanced',
      duration: 60,
      creditCost: 3,
      averageRating: 4.7,
      ratingCount: 8,
      createdAt: now - 9 * DAY_MS,
      slots: [
        {
          id: 'slot-105',
          startTime: meeraBookingBStart,
          endTime: meeraBookingBEnd,
          bookedByBookingId: 'BK-1002',
        },
        {
          id: 'slot-106',
          startTime: now - 3 * HOUR_MS,
          endTime: now - 2 * HOUR_MS,
          bookedByBookingId: null, // Past slot
        },
        {
          id: 'slot-107',
          startTime: now + 75 * MIN_MS,
          endTime: now + 135 * MIN_MS,
          bookedByBookingId: null, // <2h slot for testing 50% refund after fresh booking
        },
        {
          id: 'slot-108',
          startTime: baseHour + 60 * HOUR_MS,
          endTime: baseHour + 61 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-3',
      title: 'System Design & Microservices Prep',
      description: 'Hands-on architecture walkthroughs covering caching, queues, rate limiting, and scaling.',
      mentorId: 'm-rohan',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      averageRating: 4.9,
      ratingCount: 15,
      createdAt: now - 8 * DAY_MS,
      slots: [
        {
          id: 'slot-109',
          startTime: now + 6 * HOUR_MS,
          endTime: now + 7 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-110',
          startTime: baseHour + 30 * HOUR_MS,
          endTime: baseHour + 31 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-111',
          startTime: baseHour + 96 * HOUR_MS,
          endTime: baseHour + 97 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-4',
      title: 'UI Systems & Figma Components',
      description: 'Build scalable design tokens, auto-layout components, and interactive prototypes.',
      mentorId: 'm-priya',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 2,
      averageRating: 4.8,
      ratingCount: 11,
      createdAt: now - 8 * DAY_MS,
      slots: [
        {
          id: 'slot-112',
          startTime: kabirBooking1Start,
          endTime: kabirBooking1End,
          bookedByBookingId: 'BK-1003',
        },
      ], // 0 open future slots -> Fully Booked
    },
    {
      id: 'off-5',
      title: 'Wireframing & Mobile UX Patterns',
      description: 'Rapid mobile-first wireframing, hierarchy critique, and thumb-zone ergonomics.',
      mentorId: 'm-priya',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      averageRating: 4.6,
      ratingCount: 7,
      createdAt: now - 7 * DAY_MS,
      slots: [
        {
          id: 'slot-113',
          startTime: now + 5 * HOUR_MS,
          endTime: now + 5 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-114',
          startTime: baseHour + 28 * HOUR_MS,
          endTime: baseHour + 28 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-115',
          startTime: baseHour + 78 * HOUR_MS,
          endTime: baseHour + 78 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-6',
      title: 'Conversational Spanish Essentials',
      description: 'Practice everyday dialogues, pronunciation, and natural travel expressions.',
      mentorId: 'm-priya',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      averageRating: 4.5,
      ratingCount: 9,
      createdAt: now - 7 * DAY_MS,
      slots: [
        {
          id: 'slot-116',
          startTime: kabirBooking2Start,
          endTime: kabirBooking2End,
          bookedByBookingId: 'BK-1004',
        },
        {
          id: 'slot-117',
          startTime: now - 90 * MIN_MS,
          endTime: now - 60 * MIN_MS,
          bookedByBookingId: null, // Past slot
        },
        {
          id: 'slot-118',
          startTime: baseHour + 40 * HOUR_MS,
          endTime: baseHour + 40 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-119',
          startTime: baseHour + 120 * HOUR_MS,
          endTime: baseHour + 120 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-7',
      title: 'Python Data Wrangling with Pandas',
      description: 'Clean messy datasets, group aggregations, and build repeatable analysis notebooks.',
      mentorId: 'm-aarav',
      category: 'Data & AI',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      averageRating: 4.7,
      ratingCount: 10,
      createdAt: now - 6 * DAY_MS,
      slots: [
        {
          id: 'slot-120',
          startTime: sharedSlotStart,
          endTime: sharedSlotStart + 60 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-121',
          startTime: now + 75 * MIN_MS,
          endTime: now + 135 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-122',
          startTime: baseHour + 98 * HOUR_MS,
          endTime: baseHour + 99 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-8',
      title: 'Acoustic Guitar Chords & Rhythm',
      description: 'Smooth chord transitions, strumming patterns, and beginner fingerstyle fundamentals.',
      mentorId: 'm-aarav',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      averageRating: 4.8,
      ratingCount: 14,
      createdAt: now - 6 * DAY_MS,
      slots: [
        {
          id: 'slot-123',
          startTime: kabirBooking3Start,
          endTime: kabirBooking3End,
          bookedByBookingId: 'BK-1005',
        },
        {
          id: 'slot-124',
          startTime: now + 6 * HOUR_MS,
          endTime: now + 6 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-125',
          startTime: baseHour + 54 * HOUR_MS,
          endTime: baseHour + 54 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-9',
      title: 'Discrete Math & Graph Theory',
      description: 'Crack proofs, induction, recurrence relations, and shortest-path algorithms.',
      mentorId: 'm-aarav',
      category: 'Academics',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      averageRating: 4.4,
      ratingCount: 6,
      createdAt: now - 5 * DAY_MS,
      slots: [
        {
          id: 'slot-126',
          startTime: baseHour + 32 * HOUR_MS,
          endTime: baseHour + 33 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-127',
          startTime: baseHour + 80 * HOUR_MS,
          endTime: baseHour + 81 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-128',
          startTime: baseHour + 144 * HOUR_MS,
          endTime: baseHour + 145 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-10',
      title: 'Tailwind CSS & Responsive Layouts',
      description: 'Design crisp SaaS dashboards with CSS Grid, Flexbox, and dark-mode tokens.',
      mentorId: 'm-meera',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      averageRating: 4.6,
      ratingCount: 5,
      createdAt: now - 5 * DAY_MS,
      slots: [
        {
          id: 'slot-129',
          startTime: now + 5 * HOUR_MS,
          endTime: now + 5 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-130',
          startTime: baseHour + 48 * HOUR_MS,
          endTime: baseHour + 48 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-131',
          startTime: baseHour + 122 * HOUR_MS,
          endTime: baseHour + 122 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-11',
      title: 'Prompt Engineering & LLM Workflows',
      description: 'Design structured tool-calling prompts, eval rubrics, and reliable agent flows.',
      mentorId: 'm-meera',
      category: 'Data & AI',
      level: 'Intermediate',
      duration: 60,
      creditCost: 5,
      averageRating: 4.9,
      ratingCount: 9,
      createdAt: now - 4 * DAY_MS,
      slots: [
        {
          id: 'slot-132',
          startTime: baseHour + 27 * HOUR_MS,
          endTime: baseHour + 28 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-133',
          startTime: baseHour + 75 * HOUR_MS,
          endTime: baseHour + 76 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-134',
          startTime: baseHour + 146 * HOUR_MS,
          endTime: baseHour + 147 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-12',
      title: 'Public Speaking & Pitch Polish',
      description: 'Structure technical demos, control pacing, and deliver persuasive 5-minute pitches.',
      mentorId: 'm-meera',
      category: 'Languages',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      averageRating: 4.5,
      ratingCount: 4,
      createdAt: now - 3 * DAY_MS,
      slots: [
        {
          id: 'slot-135',
          startTime: now + 8 * HOUR_MS,
          endTime: now + 8 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-136',
          startTime: baseHour + 52 * HOUR_MS,
          endTime: baseHour + 52 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-137',
          startTime: baseHour + 124 * HOUR_MS,
          endTime: baseHour + 124 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-13',
      title: 'Music Theory & Ear Training',
      description: 'Identify intervals, modal chord progressions, and harmonize melodies by ear.',
      mentorId: 'm-kabir',
      category: 'Music',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      averageRating: 4.7,
      ratingCount: 7,
      createdAt: now - 3 * DAY_MS,
      slots: [
        {
          id: 'slot-138',
          startTime: sharedSlotStart,
          endTime: sharedSlotStart + 60 * MIN_MS,
          bookedByBookingId: null, // Shares exact same future slot as off-1 for overlap testing!
        },
        {
          id: 'slot-139',
          startTime: baseHour + 97 * HOUR_MS,
          endTime: baseHour + 98 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-140',
          startTime: baseHour + 148 * HOUR_MS,
          endTime: baseHour + 149 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-14',
      title: 'Linear Algebra for Machine Learning',
      description: 'Intuitive mastery of eigenvalues, SVD, projections, and matrix calculus.',
      mentorId: 'm-kabir',
      category: 'Academics',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      averageRating: 4.8,
      ratingCount: 11,
      createdAt: now - 2 * DAY_MS,
      slots: [
        {
          id: 'slot-141',
          startTime: now + 7 * HOUR_MS,
          endTime: now + 8 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-142',
          startTime: baseHour + 56 * HOUR_MS,
          endTime: baseHour + 57 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-143',
          startTime: baseHour + 125 * HOUR_MS,
          endTime: baseHour + 126 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-15',
      title: 'Full-Stack Web Apps with Next.js & APIs',
      description: 'Build production routes, server validation, and responsive dashboards end to end.',
      mentorId: 'm-vikram',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      averageRating: 4.9,
      ratingCount: 18,
      createdAt: now - 2 * DAY_MS,
      slots: [
        {
          id: 'slot-144',
          startTime: now + 6 * HOUR_MS,
          endTime: now + 7 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-145',
          startTime: baseHour + 34 * HOUR_MS,
          endTime: baseHour + 35 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-146',
          startTime: baseHour + 82 * HOUR_MS,
          endTime: baseHour + 83 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-16',
      title: 'Applied Machine Learning & Model Evaluation',
      description: 'Train classification pipelines, tune hyperparameters, and interpret confusion matrices.',
      mentorId: 'm-ananya',
      category: 'Data & AI',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      averageRating: 4.95,
      ratingCount: 21,
      createdAt: now - 2 * DAY_MS,
      slots: [
        {
          id: 'slot-147',
          startTime: now + 9 * HOUR_MS,
          endTime: now + 10 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-148',
          startTime: baseHour + 38 * HOUR_MS,
          endTime: baseHour + 39 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-149',
          startTime: baseHour + 86 * HOUR_MS,
          endTime: baseHour + 87 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-17',
      title: 'Portfolio UI Critique & Brand Storytelling',
      description: 'Polish your design case studies, visual hierarchy, and interactive Figma flows.',
      mentorId: 'm-neha',
      category: 'Design',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      averageRating: 4.85,
      ratingCount: 16,
      createdAt: now - 2 * DAY_MS,
      slots: [
        {
          id: 'slot-150',
          startTime: now + 4 * HOUR_MS,
          endTime: now + 4 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-151',
          startTime: baseHour + 29 * HOUR_MS,
          endTime: baseHour + 29 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-152',
          startTime: baseHour + 77 * HOUR_MS,
          endTime: baseHour + 77 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-18',
      title: 'Docker Containers & GitHub Actions CI/CD',
      description: 'Containerize full-stack projects and automate zero-downtime cloud deployments.',
      mentorId: 'm-ishaan',
      category: 'Programming',
      level: 'Beginner',
      duration: 60,
      creditCost: 3,
      averageRating: 4.8,
      ratingCount: 13,
      createdAt: now - 1 * DAY_MS,
      slots: [
        {
          id: 'slot-153',
          startTime: now + 10 * HOUR_MS,
          endTime: now + 11 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-154',
          startTime: baseHour + 44 * HOUR_MS,
          endTime: baseHour + 45 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-155',
          startTime: baseHour + 92 * HOUR_MS,
          endTime: baseHour + 93 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-19',
      title: 'Dynamic Programming & Combinatorics Lab',
      description: 'Turn recursive intuition into fast bottom-up DP solutions for coding interviews.',
      mentorId: 'm-siddharth',
      category: 'Academics',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      averageRating: 4.9,
      ratingCount: 19,
      createdAt: now - 1 * DAY_MS,
      slots: [
        {
          id: 'slot-156',
          startTime: now + 11 * HOUR_MS,
          endTime: now + 12 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-157',
          startTime: baseHour + 50 * HOUR_MS,
          endTime: baseHour + 51 * HOUR_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-158',
          startTime: baseHour + 100 * HOUR_MS,
          endTime: baseHour + 101 * HOUR_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-20',
      title: 'Mock Technical Interviews & Presentation Skills',
      description: 'Practice structured engineering communication, whiteboarding clarity, and Q&A poise.',
      mentorId: 'm-kavya',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      averageRating: 4.9,
      ratingCount: 17,
      createdAt: now - 1 * DAY_MS,
      slots: [
        {
          id: 'slot-159',
          startTime: now + 5 * HOUR_MS,
          endTime: now + 5 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-160',
          startTime: baseHour + 36 * HOUR_MS,
          endTime: baseHour + 36 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
        {
          id: 'slot-161',
          startTime: baseHour + 88 * HOUR_MS,
          endTime: baseHour + 88 * HOUR_MS + 30 * MIN_MS,
          bookedByBookingId: null,
        },
      ],
    },
    {
      id: 'off-21',
      title: 'Frontend Accessibility & ARIA Patterns',
      description: 'Audit keyboard navigation, focus traps, and screen-reader semantics in React apps.',
      mentorId: 'm-tanvi',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      averageRating: 4.9,
      ratingCount: 14,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-162', startTime: now + 4 * HOUR_MS, endTime: now + 4 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
        { id: 'slot-163', startTime: baseHour + 30 * HOUR_MS, endTime: baseHour + 30 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
        { id: 'slot-164', startTime: baseHour + 74 * HOUR_MS, endTime: baseHour + 74 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-22',
      title: 'Node.js REST APIs & Auth Security',
      description: 'Design resilient API validation, rate limiting, and token refresh flows.',
      mentorId: 'm-omkar',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      averageRating: 4.85,
      ratingCount: 12,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-165', startTime: now + 6 * HOUR_MS, endTime: now + 7 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-166', startTime: baseHour + 42 * HOUR_MS, endTime: baseHour + 43 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-167', startTime: baseHour + 90 * HOUR_MS, endTime: baseHour + 91 * HOUR_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-23',
      title: 'Kubernetes & Cloud Native Foundations',
      description: 'Understand pods, services, rolling deployments, and health probes.',
      mentorId: 'm-karthik',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      creditCost: 4,
      averageRating: 4.9,
      ratingCount: 15,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-168', startTime: now + 7 * HOUR_MS, endTime: now + 8 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-169', startTime: baseHour + 46 * HOUR_MS, endTime: baseHour + 47 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-170', startTime: baseHour + 94 * HOUR_MS, endTime: baseHour + 95 * HOUR_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-24',
      title: 'Product Analytics & SQL Funnels',
      description: 'Measure user retention cohorts, activation funnels, and experiment lift.',
      mentorId: 'm-divya',
      category: 'Data & AI',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      averageRating: 4.8,
      ratingCount: 11,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-171', startTime: now + 5 * HOUR_MS, endTime: now + 5 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
        { id: 'slot-172', startTime: baseHour + 32 * HOUR_MS, endTime: baseHour + 32 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
        { id: 'slot-173', startTime: baseHour + 79 * HOUR_MS, endTime: baseHour + 79 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-25',
      title: 'Motion Design & Microinteractions in Figma',
      description: 'Craft spring transitions, interactive states, and sleek SaaS UI polish.',
      mentorId: 'm-rhea',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      averageRating: 4.9,
      ratingCount: 16,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-174', startTime: now + 8 * HOUR_MS, endTime: now + 9 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-175', startTime: baseHour + 40 * HOUR_MS, endTime: baseHour + 41 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-176', startTime: baseHour + 84 * HOUR_MS, endTime: baseHour + 85 * HOUR_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-26',
      title: 'Financial Modeling & Spreadsheet Automation',
      description: 'Build clean cash-flow forecasts, sensitivity tables, and automated sheets.',
      mentorId: 'm-arjun',
      category: 'Academics',
      level: 'Beginner',
      duration: 60,
      creditCost: 2,
      averageRating: 4.75,
      ratingCount: 10,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-177', startTime: now + 9 * HOUR_MS, endTime: now + 10 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-178', startTime: baseHour + 52 * HOUR_MS, endTime: baseHour + 53 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-179', startTime: baseHour + 104 * HOUR_MS, endTime: baseHour + 105 * HOUR_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-27',
      title: 'Generative AI & RAG App Architecture',
      description: 'Design hybrid search retrieval, chunking strategies, and grounded LLM citations.',
      mentorId: 'm-nandini',
      category: 'Data & AI',
      level: 'Advanced',
      duration: 60,
      creditCost: 5,
      averageRating: 4.95,
      ratingCount: 19,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-180', startTime: now + 6 * HOUR_MS, endTime: now + 7 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-181', startTime: baseHour + 37 * HOUR_MS, endTime: baseHour + 38 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-182', startTime: baseHour + 85 * HOUR_MS, endTime: baseHour + 86 * HOUR_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-28',
      title: 'Acoustic & Fingerpicking Guitar Lab',
      description: 'Build fingerstyle independence, percussive grooves, and clean barre chords.',
      mentorId: 'm-yash',
      category: 'Music',
      level: 'Intermediate',
      duration: 30,
      creditCost: 2,
      averageRating: 4.8,
      ratingCount: 13,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-183', startTime: now + 4 * HOUR_MS, endTime: now + 4 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
        { id: 'slot-184', startTime: baseHour + 31 * HOUR_MS, endTime: baseHour + 31 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
        { id: 'slot-185', startTime: baseHour + 76 * HOUR_MS, endTime: baseHour + 76 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-29',
      title: 'Java Spring Boot & Microservices',
      description: 'Structure clean REST controllers, service layers, and JPA repositories.',
      mentorId: 'm-harsha',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      averageRating: 4.85,
      ratingCount: 14,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-186', startTime: now + 7 * HOUR_MS, endTime: now + 8 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-187', startTime: baseHour + 45 * HOUR_MS, endTime: baseHour + 46 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-188', startTime: baseHour + 95 * HOUR_MS, endTime: baseHour + 96 * HOUR_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-30',
      title: 'German A1 Conversation & Grammar',
      description: 'Master everyday German phrases, verb placement, and confident pronunciation.',
      mentorId: 'm-swathi',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      creditCost: 1,
      averageRating: 4.75,
      ratingCount: 9,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-189', startTime: now + 5 * HOUR_MS, endTime: now + 5 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
        { id: 'slot-190', startTime: baseHour + 33 * HOUR_MS, endTime: baseHour + 33 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
        { id: 'slot-191', startTime: baseHour + 81 * HOUR_MS, endTime: baseHour + 81 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-31',
      title: 'Contemporary & Carnatic Keyboard Chords',
      description: 'Explore lush harmonic voicings, raga improvisation, and live accompaniment.',
      mentorId: 'm-pranav',
      category: 'Music',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      averageRating: 4.85,
      ratingCount: 12,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-192', startTime: now + 6 * HOUR_MS, endTime: now + 7 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-193', startTime: baseHour + 39 * HOUR_MS, endTime: baseHour + 40 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-194', startTime: baseHour + 87 * HOUR_MS, endTime: baseHour + 88 * HOUR_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-32',
      title: 'Deep Learning & Computer Vision Basics',
      description: 'Build image classifiers with transfer learning and inspect feature maps.',
      mentorId: 'm-lakshmi',
      category: 'Data & AI',
      level: 'Intermediate',
      duration: 60,
      creditCost: 4,
      averageRating: 4.9,
      ratingCount: 15,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-195', startTime: now + 8 * HOUR_MS, endTime: now + 9 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-196', startTime: baseHour + 47 * HOUR_MS, endTime: baseHour + 48 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-197', startTime: baseHour + 99 * HOUR_MS, endTime: baseHour + 100 * HOUR_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-33',
      title: 'Design Thinking & User Research Methods',
      description: 'Run structured user interviews, affinity maps, and usability test scripts.',
      mentorId: 'm-shruti',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      creditCost: 2,
      averageRating: 4.8,
      ratingCount: 11,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-198', startTime: now + 5 * HOUR_MS, endTime: now + 5 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
        { id: 'slot-199', startTime: baseHour + 35 * HOUR_MS, endTime: baseHour + 35 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
        { id: 'slot-200', startTime: baseHour + 83 * HOUR_MS, endTime: baseHour + 83 * HOUR_MS + 30 * MIN_MS, bookedByBookingId: null },
      ],
    },
    {
      id: 'off-34',
      title: 'Docker, Containers & Cloud Deployment',
      description: 'Package Node and React apps into clean containers and automate CI/CD pipelines.',
      mentorId: 'm-ved',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      creditCost: 3,
      averageRating: 4.9,
      ratingCount: 14,
      createdAt: now - 1 * DAY_MS,
      slots: [
        { id: 'slot-201', startTime: now + 5 * HOUR_MS, endTime: now + 6 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-202', startTime: baseHour + 30 * HOUR_MS, endTime: baseHour + 31 * HOUR_MS, bookedByBookingId: null },
        { id: 'slot-203', startTime: baseHour + 78 * HOUR_MS, endTime: baseHour + 79 * HOUR_MS, bookedByBookingId: null },
      ],
    },
  ];

  const bookings: Booking[] = [
    {
      id: 'BK-1001',
      offerId: 'off-1',
      slotId: 'slot-101',
      learnerId: 'm-meera',
      mentorId: 'm-rohan',
      skillTitle: 'TypeScript & React State Architecture',
      category: 'Programming',
      duration: 60,
      creditCost: 3,
      startTime: meeraBookingAStart,
      endTime: meeraBookingAEnd,
      status: 'Booked',
      createdAt: now - 6 * HOUR_MS,
    },
    {
      id: 'BK-1002',
      offerId: 'off-2',
      slotId: 'slot-105',
      learnerId: 'm-meera',
      mentorId: 'm-rohan',
      skillTitle: 'SQL Query Optimization & Indexing',
      category: 'Data & AI',
      duration: 60,
      creditCost: 3,
      startTime: meeraBookingBStart,
      endTime: meeraBookingBEnd,
      status: 'Booked',
      createdAt: now - 4 * HOUR_MS,
    },
    {
      id: 'BK-1003',
      offerId: 'off-4',
      slotId: 'slot-112',
      learnerId: 'm-kabir',
      mentorId: 'm-priya',
      skillTitle: 'UI Systems & Figma Components',
      category: 'Design',
      duration: 60,
      creditCost: 2,
      startTime: kabirBooking1Start,
      endTime: kabirBooking1End,
      status: 'Booked',
      createdAt: now - 5 * HOUR_MS,
    },
    {
      id: 'BK-1004',
      offerId: 'off-6',
      slotId: 'slot-116',
      learnerId: 'm-kabir',
      mentorId: 'm-priya',
      skillTitle: 'Conversational Spanish Essentials',
      category: 'Languages',
      duration: 30,
      creditCost: 1,
      startTime: kabirBooking2Start,
      endTime: kabirBooking2End,
      status: 'Booked',
      createdAt: now - 3 * HOUR_MS,
    },
    {
      id: 'BK-1005',
      offerId: 'off-8',
      slotId: 'slot-123',
      learnerId: 'm-kabir',
      mentorId: 'm-aarav',
      skillTitle: 'Acoustic Guitar Chords & Rhythm',
      category: 'Music',
      duration: 30,
      creditCost: 1,
      startTime: kabirBooking3Start,
      endTime: kabirBooking3End,
      status: 'Booked',
      createdAt: now - 2 * HOUR_MS,
    },
  ];

  const ledger: LedgerEntry[] = [
    {
      id: 'led-1001',
      memberId: 'm-meera',
      type: 'Booking',
      amount: -3,
      bookingId: 'BK-1001',
      sessionTitle: 'TypeScript & React State Architecture',
      description: 'Booked "TypeScript & React State Architecture" with Rohan Verma',
      createdAt: now - 6 * HOUR_MS,
    },
    {
      id: 'led-1002',
      memberId: 'm-meera',
      type: 'Booking',
      amount: -3,
      bookingId: 'BK-1002',
      sessionTitle: 'SQL Query Optimization & Indexing',
      description: 'Booked "SQL Query Optimization & Indexing" with Rohan Verma',
      createdAt: now - 4 * HOUR_MS,
    },
    {
      id: 'led-1003',
      memberId: 'm-kabir',
      type: 'Booking',
      amount: -2,
      bookingId: 'BK-1003',
      sessionTitle: 'UI Systems & Figma Components',
      description: 'Booked "UI Systems & Figma Components" with Priya Kulkarni',
      createdAt: now - 5 * HOUR_MS,
    },
    {
      id: 'led-1004',
      memberId: 'm-kabir',
      type: 'Booking',
      amount: -1,
      bookingId: 'BK-1004',
      sessionTitle: 'Conversational Spanish Essentials',
      description: 'Booked "Conversational Spanish Essentials" with Priya Kulkarni',
      createdAt: now - 3 * HOUR_MS,
    },
    {
      id: 'led-1005',
      memberId: 'm-kabir',
      type: 'Booking',
      amount: -1,
      bookingId: 'BK-1005',
      sessionTitle: 'Acoustic Guitar Chords & Rhythm',
      description: 'Booked "Acoustic Guitar Chords & Rhythm" with Aarav Sharma',
      createdAt: now - 2 * HOUR_MS,
    },
  ];

  return {
    version: STATE_VERSION,
    members,
    offers,
    bookings,
    ledger,
    selectedMemberId: 'm-aarav',
    nextBookingSeq: 1006,
    nextOfferSeq: 35,
    nextSlotSeq: 204,
    nextLedgerSeq: 1006,
  };
}

function hydrateStateWithLocationsAndMentors(
  existing: SkillSwapState,
  now: number
): SkillSwapState {
  const seed = createInitialState(now);
  const seedMemberMap = new Map(seed.members.map((m) => [m.id, m]));

  const existingMemberIds = new Set(existing.members.map((m) => m.id));
  const updatedMembers = existing.members.map((m) => ({
    ...m,
    location: m.location ?? seedMemberMap.get(m.id)?.location ?? 'Pune',
  }));
  for (const sm of seed.members) {
    if (!existingMemberIds.has(sm.id)) {
      updatedMembers.push(sm);
    }
  }

  const existingOfferIds = new Set(existing.offers.map((o) => o.id));
  const updatedOffers = [...existing.offers];
  for (const so of seed.offers) {
    if (!existingOfferIds.has(so.id)) {
      updatedOffers.push(so);
    }
  }

  return {
    ...existing,
    members: updatedMembers,
    offers: updatedOffers,
    nextOfferSeq: Math.max(existing.nextOfferSeq ?? 21, seed.nextOfferSeq),
    nextSlotSeq: Math.max(existing.nextSlotSeq ?? 162, seed.nextSlotSeq),
  };
}

/**
 * Loads state from localStorage with validation, safely hydrating regional mentors & locations.
 */
export function loadState(now: number = Date.now()): SkillSwapState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialState(now);
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState(now);
      saveState(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      !isRecord(parsed) ||
      parsed.version !== STATE_VERSION ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.bookings) ||
      !Array.isArray(parsed.ledger) ||
      typeof parsed.selectedMemberId !== 'string'
    ) {
      const initial = createInitialState(now);
      saveState(initial);
      return initial;
    }
    const hydrated = hydrateStateWithLocationsAndMentors(
      parsed as unknown as SkillSwapState,
      now
    );
    saveState(hydrated);
    return hydrated;
  } catch {
    const initial = createInitialState(now);
    saveState(initial);
    return initial;
  }
}

export function saveState(state: SkillSwapState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in constrained environments
  }
}

export function resetDemoData(now: number = Date.now()): SkillSwapState {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  const fresh = createInitialState(now);
  saveState(fresh);
  return fresh;
}

/**
 * Strictly computes current balance from STARTING_CREDITS + ledger sum.
 * Balance can never drift from the ledger.
 */
export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((sum, entry) => sum + entry.amount, 0);
  return STARTING_CREDITS + ledgerSum;
}

export function getMemberLedger(state: SkillSwapState, memberId: string): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .sort((a, b) => b.createdAt - a.createdAt || b.id.localeCompare(a.id));
}

export function getWalletSummary(state: SkillSwapState, memberId: string): WalletSummary {
  const entries = getMemberLedger(state, memberId);
  const ledgerSum = entries.reduce((sum, entry) => sum + entry.amount, 0);
  const balance = STARTING_CREDITS + ledgerSum;

  const totalSpent = entries
    .filter((e) => e.type === 'Booking')
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);
  const totalRefunded = entries
    .filter((e) => e.type === 'Refund')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalEarned = entries
    .filter((e) => e.type === 'Earning')
    .reduce((sum, e) => sum + e.amount, 0);

  return {
    startingCredits: STARTING_CREDITS,
    balance,
    ledgerSum,
    totalSpent,
    totalRefunded,
    totalEarned,
    isReconciled: balance === STARTING_CREDITS + ledgerSum,
    entries,
  };
}

export function getMemberById(state: SkillSwapState, memberId: string): Member | undefined {
  return state.members.find((m) => m.id === memberId);
}

export function getSlotStatus(
  slot: TimeSlot,
  bookings: Booking[],
  now: number = Date.now()
): SlotStatus {
  const isBookedActive =
    slot.bookedByBookingId !== null ||
    bookings.some((b) => b.slotId === slot.id && b.status === 'Booked');
  if (isBookedActive) return 'Taken';
  if (slot.startTime <= now) return 'Past';
  return 'Available';
}

export function getOpenFutureSlotsCount(
  offer: SkillOffer,
  bookings: Booking[],
  now: number = Date.now()
): number {
  return offer.slots.filter((slot) => getSlotStatus(slot, bookings, now) === 'Available').length;
}

export function getActiveLearnerBookings(state: SkillSwapState, learnerId: string): Booking[] {
  return state.bookings.filter((b) => b.learnerId === learnerId && b.status === 'Booked');
}

export function getLearnerBookings(state: SkillSwapState, learnerId: string): Booking[] {
  return state.bookings
    .filter((b) => b.learnerId === learnerId)
    .sort((a, b) => a.startTime - b.startTime);
}

export function getMentorBookings(state: SkillSwapState, mentorId: string): Booking[] {
  return state.bookings
    .filter((b) => b.mentorId === mentorId)
    .sort((a, b) => a.startTime - b.startTime);
}

export function getRecommendedOffers(
  state: SkillSwapState,
  memberId: string,
  now: number = Date.now()
): { offers: SkillOffer[]; basedOnCategories: SkillCategory[] } {
  const memberBookings = state.bookings.filter((b) => b.learnerId === memberId);
  const categoryCounts = new Map<SkillCategory, number>();
  for (const b of memberBookings) {
    categoryCounts.set(b.category, (categoryCounts.get(b.category) ?? 0) + 1);
  }
  const basedOnCategories = Array.from(categoryCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([cat]) => cat);

  const bookableOthers = state.offers.filter(
    (offer) =>
      offer.mentorId !== memberId &&
      getOpenFutureSlotsCount(offer, state.bookings, now) > 0
  );

  if (basedOnCategories.length === 0) {
    const topRated = [...bookableOthers]
      .sort((a, b) => b.averageRating - a.averageRating || b.ratingCount - a.ratingCount)
      .slice(0, 3);
    return { offers: topRated, basedOnCategories: [] };
  }

  const prioritized = [...bookableOthers]
    .sort((a, b) => {
      const aMatch = basedOnCategories.includes(a.category) ? 1 : 0;
      const bMatch = basedOnCategories.includes(b.category) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return b.averageRating - a.averageRating;
    })
    .slice(0, 3);

  return { offers: prioritized, basedOnCategories };
}

export function getTopMentorsLeaderboard(
  state: SkillSwapState
): Array<{ member: Member; completedCount: number; creditsEarned: number; activeOffers: number }> {
  return state.members
    .map((member) => {
      const completedCount = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      ).length;
      const creditsEarned = state.ledger
        .filter((e) => e.memberId === member.id && e.type === 'Earning')
        .reduce((sum, e) => sum + e.amount, 0);
      const activeOffers = state.offers.filter((o) => o.mentorId === member.id).length;
      return { member, completedCount, creditsEarned, activeOffers };
    })
    .sort(
      (a, b) =>
        b.completedCount - a.completedCount ||
        b.creditsEarned - a.creditsEarned ||
        b.activeOffers - a.activeOffers
    );
}

/**
 * Books a session slot with all 5 strict validations:
 * 1) Own offer block
 * 2) Taken or past slot block
 * 3) Max 3 active bookings block
 * 4) Overlapping time interval [startTime, endTime) block
 * 5) Insufficient credits block
 */
export function bookSession(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now: number = Date.now()
): EngineResult<Booking> {
  const learner = getMemberById(state, learnerId);
  if (!learner) {
    return { ok: false, error: 'Selected demo member could not be found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer could not be found.' };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot could not be found.' };
  }

  // Rule 5: Prevent booking one's own offer
  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      error: 'Action blocked: you cannot book your own skill offer.',
    };
  }

  // Rule 2a: Slot already taken
  const slotHasActiveBooking = state.bookings.some(
    (b) => b.slotId === slot.id && b.status === 'Booked'
  );
  if (slot.bookedByBookingId !== null || slotHasActiveBooking) {
    return {
      ok: false,
      error: 'Slot unavailable: this slot is already booked.',
    };
  }

  // Rule 2b: Slot in the past
  if (slot.startTime <= now) {
    return {
      ok: false,
      error: 'Slot unavailable: cannot book a slot in the past.',
    };
  }

  const activeBookings = getActiveLearnerBookings(state, learnerId);

  // Rule 3: Maximum 3 active bookings per learner
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error:
        'Booking limit reached: you can hold a maximum of 3 active bookings at a time.',
    };
  }

  // Rule 4: Overlapping session check on half-open interval [startTime, endTime)
  const overlapping = activeBookings.find(
    (b) => slot.startTime < b.endTime && slot.endTime > b.startTime
  );
  if (overlapping) {
    return {
      ok: false,
      error: 'Time conflict: this slot overlaps with an existing booking.',
    };
  }

  // Rule 1: Sufficient credits
  const currentBalance = getMemberBalance(state, learnerId);
  if (currentBalance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits: you need ${offer.creditCost} credits but only have ${currentBalance}.`,
    };
  }

  const mentor = getMemberById(state, offer.mentorId);
  const bookingId = `BK-${state.nextBookingSeq}`;
  const ledgerId = `led-${state.nextLedgerSeq}`;

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    category: offer.category,
    duration: offer.duration,
    creditCost: offer.creditCost,
    startTime: slot.startTime,
    endTime: slot.endTime,
    status: 'Booked',
    createdAt: now,
  };

  const newLedgerEntry: LedgerEntry = {
    id: ledgerId,
    memberId: learnerId,
    type: 'Booking',
    amount: -offer.creditCost,
    bookingId,
    sessionTitle: offer.title,
    description: `Booked "${offer.title}" with ${mentor?.name ?? 'Mentor'}`,
    createdAt: now,
  };

  const updatedOffers = state.offers.map((o) =>
    o.id !== offer.id
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== slot.id ? s : { ...s, bookedByBookingId: bookingId }
          ),
        }
  );

  const nextState: SkillSwapState = {
    ...state,
    offers: updatedOffers,
    bookings: [...state.bookings, newBooking],
    ledger: [...state.ledger, newLedgerEntry],
    nextBookingSeq: state.nextBookingSeq + 1,
    nextLedgerSeq: state.nextLedgerSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    data: newBooking,
    message: `Booking confirmed! Reference ID: ${bookingId} (${offer.creditCost} credits deducted).`,
  };
}

/**
 * Preview refund amount using the 2-hour rule:
 * >= 2h before startTime => 100% refund
 * < 2h before startTime => 50% rounded down (Math.floor(cost / 2))
 */
export function previewCancellationRefund(
  booking: Booking,
  now: number = Date.now()
): { refundAmount: number; isFullRefund: boolean } {
  const isFullRefund = booking.startTime - now >= TWO_HOURS_MS;
  const refundAmount = isFullRefund
    ? booking.creditCost
    : Math.floor(booking.creditCost / 2);
  return { refundAmount, isFullRefund };
}

/**
 * Cancels a Booked session, releases the time slot, and records a Refund ledger entry.
 */
export function cancelBooking(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  now: number = Date.now()
): EngineResult<{ booking: Booking; refundAmount: number; isFullRefund: boolean }> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'Action blocked: you can only cancel your own bookings.' };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Action blocked: ${booking.status} sessions cannot be cancelled.`,
    };
  }

  // Prevent duplicate refunds
  const alreadyRefunded = state.ledger.some(
    (entry) => entry.bookingId === booking.id && entry.type === 'Refund'
  );
  if (alreadyRefunded) {
    return {
      ok: false,
      error: 'Action blocked: a refund has already been issued for this booking.',
    };
  }

  const { refundAmount, isFullRefund } = previewCancellationRefund(booking, now);

  const updatedBooking: Booking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: now,
    refundAmount,
  };

  const refundEntry: LedgerEntry = {
    id: `led-${state.nextLedgerSeq}`,
    memberId: learnerId,
    type: 'Refund',
    amount: refundAmount,
    bookingId: booking.id,
    sessionTitle: booking.skillTitle,
    description: isFullRefund
      ? `Full refund (>= 2h notice) for "${booking.skillTitle}"`
      : `50% late-cancellation refund (< 2h notice) for "${booking.skillTitle}"`,
    createdAt: now,
  };

  const updatedOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== booking.slotId ? s : { ...s, bookedByBookingId: null }
          ),
        }
  );

  const nextState: SkillSwapState = {
    ...state,
    offers: updatedOffers,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    ledger: [...state.ledger, refundEntry],
    nextLedgerSeq: state.nextLedgerSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    data: { booking: updatedBooking, refundAmount, isFullRefund },
    message: `Session ${booking.id} cancelled. ${refundAmount} credit${refundAmount === 1 ? '' : 's'} refunded (${isFullRefund ? '100% full refund' : '50% rounded down'}).`,
  };
}

/**
 * Mentor marks a Booked session as Completed strictly after its startTime.
 * Transfers credits to the mentor via an Earning ledger entry.
 */
export function completeBooking(
  state: SkillSwapState,
  mentorId: string,
  bookingId: string,
  now: number = Date.now()
): EngineResult<Booking> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.mentorId !== mentorId) {
    return {
      ok: false,
      error: 'Action blocked: only the assigned mentor can complete this session.',
    };
  }

  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      error: 'Action blocked: cancelled sessions cannot be marked as completed.',
    };
  }

  if (booking.status === 'Completed') {
    return {
      ok: false,
      error: 'Action blocked: this session is already marked as completed.',
    };
  }

  if (now < booking.startTime) {
    return {
      ok: false,
      error: 'Cannot complete before the session start time.',
    };
  }

  // Prevent duplicate mentor payouts
  const alreadyEarned = state.ledger.some(
    (entry) => entry.bookingId === booking.id && entry.type === 'Earning'
  );
  if (alreadyEarned) {
    return {
      ok: false,
      error: 'Action blocked: mentor credits were already transferred for this booking.',
    };
  }

  const learner = getMemberById(state, booking.learnerId);

  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: now,
  };

  const earningEntry: LedgerEntry = {
    id: `led-${state.nextLedgerSeq}`,
    memberId: mentorId,
    type: 'Earning',
    amount: booking.creditCost,
    bookingId: booking.id,
    sessionTitle: booking.skillTitle,
    description: `Earned from mentoring ${learner?.name ?? 'learner'} in "${booking.skillTitle}"`,
    createdAt: now,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    ledger: [...state.ledger, earningEntry],
    nextLedgerSeq: state.nextLedgerSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    data: updatedBooking,
    message: `Session ${booking.id} marked Completed! +${booking.creditCost} credits transferred to your wallet.`,
  };
}

/**
 * Learner submits ONE rating (1..5) for a Completed session and updates the offer's average rating.
 */
export function rateBooking(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  rating: number,
  now: number = Date.now()
): EngineResult<{ booking: Booking; offer: SkillOffer }> {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: 'Rating must be a whole number between 1 and 5.' };
  }

  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'Action blocked: only the learner can rate this session.' };
  }

  if (booking.status !== 'Completed') {
    return {
      ok: false,
      error: 'Action blocked: you can only rate a session after it is Completed.',
    };
  }

  if (booking.rating !== undefined) {
    return {
      ok: false,
      error: 'Already rated: you can submit only one rating per completed session.',
    };
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (!offer) {
    return { ok: false, error: 'Associated skill offer not found.' };
  }

  const updatedBooking: Booking = {
    ...booking,
    rating,
    ratedAt: now,
  };

  const newRatingCount = offer.ratingCount + 1;
  const newAverage = Number(
    ((offer.averageRating * offer.ratingCount + rating) / newRatingCount).toFixed(2)
  );

  const updatedOffer: SkillOffer = {
    ...offer,
    averageRating: newAverage,
    ratingCount: newRatingCount,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: state.bookings.map((b) => (b.id === booking.id ? updatedBooking : b)),
    offers: state.offers.map((o) => (o.id === offer.id ? updatedOffer : o)),
  };

  return {
    ok: true,
    state: nextState,
    data: { booking: updatedBooking, offer: updatedOffer },
    message: `Thank you! Rated ${rating}/5 stars. Offer average updated to ${newAverage.toFixed(1)}.`,
  };
}

/**
 * Creates a new skill offer on the Mentor Desk with strict form & slot validation.
 */
export function createSkillOffer(
  state: SkillSwapState,
  mentorId: string,
  input: CreateOfferInput,
  now: number = Date.now()
): EngineResult<SkillOffer> {
  const mentor = getMemberById(state, mentorId);
  if (!mentor) {
    return { ok: false, error: 'Active mentor could not be found.' };
  }

  const trimmedTitle = input.title.trim();
  if (trimmedTitle.length < 3) {
    return { ok: false, error: 'Skill title is required (minimum 3 characters).' };
  }

  if (!CATEGORIES.includes(input.category)) {
    return { ok: false, error: 'Please select a valid skill category.' };
  }

  if (!LEVELS.includes(input.level)) {
    return { ok: false, error: 'Please select a valid difficulty level.' };
  }

  if (input.duration !== 30 && input.duration !== 60) {
    return { ok: false, error: 'Session duration must be 30 or 60 minutes.' };
  }

  if (!Number.isInteger(input.creditCost) || input.creditCost < 1 || input.creditCost > 5) {
    return { ok: false, error: 'Credit cost must be a whole number between 1 and 5.' };
  }

  if (!Array.isArray(input.slotStartTimes) || input.slotStartTimes.length === 0) {
    return { ok: false, error: 'Please add at least one future time slot.' };
  }

  const sortedStarts = [...input.slotStartTimes].sort((a, b) => a - b);
  const durationMs = input.duration * MIN_MS;

  for (let i = 0; i < sortedStarts.length; i += 1) {
    const start = sortedStarts[i];
    if (!Number.isFinite(start) || start <= now) {
      return { ok: false, error: 'All time slots must be scheduled in the future.' };
    }
    if (i > 0 && start < sortedStarts[i - 1] + durationMs) {
      return {
        ok: false,
        error: 'Time slots within the same offer cannot overlap each other.',
      };
    }
  }

  let nextSlotSeq = state.nextSlotSeq;
  const slots: TimeSlot[] = sortedStarts.map((startTime) => {
    const slotId = `slot-${nextSlotSeq}`;
    nextSlotSeq += 1;
    return {
      id: slotId,
      startTime,
      endTime: startTime + durationMs,
      bookedByBookingId: null,
    };
  });

  const newOffer: SkillOffer = {
    id: `off-${state.nextOfferSeq}`,
    title: trimmedTitle,
    description:
      input.description.trim() ||
      `Interactive ${input.duration}-minute ${input.level.toLowerCase()} session on ${trimmedTitle}.`,
    mentorId,
    category: input.category,
    level: input.level,
    duration: input.duration,
    creditCost: input.creditCost,
    averageRating: 0,
    ratingCount: 0,
    slots,
    createdAt: now,
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: [newOffer, ...state.offers],
    nextOfferSeq: state.nextOfferSeq + 1,
    nextSlotSeq,
  };

  return {
    ok: true,
    state: nextState,
    data: newOffer,
    message: `Skill offer "${newOffer.title}" published with ${slots.length} open slot${slots.length === 1 ? '' : 's'}!`,
  };
}

/**
 * Generates a CSV string for the member's ledger.
 */
export function exportLedgerCsv(state: SkillSwapState, memberId: string): string {
  const entries = getMemberLedger(state, memberId);
  const header = ['Date/Time', 'Type', 'Booking ID', 'Related Session', 'Amount (Credits)', 'Description'];
  const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;

  const rows = entries.map((entry) => [
    escapeCsv(new Date(entry.createdAt).toLocaleString()),
    escapeCsv(entry.type),
    escapeCsv(entry.bookingId),
    escapeCsv(entry.sessionTitle),
    escapeCsv(entry.amount > 0 ? `+${entry.amount}` : `${entry.amount}`),
    escapeCsv(entry.description),
  ]);

  return [header.map(escapeCsv).join(','), ...rows.map((r) => r.join(','))].join('\n');
}
