import type { SkillCategory, SkillOffer } from '../types/skillswap';

export const HERO_IMAGE = {
  src: '/images/hero-collab.jpg',
  alt: 'Diverse college students collaborating and learning together around a laptop in a modern campus workspace',
};

export interface HeroSlide {
  src: string;
  alt: string;
  tag: string;
  caption: string;
}

export const HERO_CAROUSEL_SLIDES: HeroSlide[] = [
  {
    src: '/images/hero-collab.jpg',
    alt: 'Diverse college students collaborating and learning together around a laptop in a modern campus workspace',
    tag: 'Peer Learning Hub',
    caption: 'Collaborate & learn together around real projects',
  },
  {
    src: '/images/hero-workshop.jpg',
    alt: 'Students discussing and reviewing UI layouts and project strategy over a laptop',
    tag: 'Live Workshops',
    caption: 'Interactive 1-on-1 feedback and project walkthroughs',
  },
  {
    src: '/images/hero-mentoring.jpg',
    alt: 'Mentor guiding a peer over a laptop in a modern workspace lounge',
    tag: '1-on-1 Mentoring',
    caption: 'Practical guidance from verified campus mentors',
  },
  {
    src: '/images/offer-lady-tech-1.jpg',
    alt: 'Female software engineer writing code on a MacBook in a tech studio',
    tag: 'Programming & Web',
    caption: 'TypeScript, React, Next.js & backend architecture',
  },
  {
    src: '/images/offer-ux-desk.jpg',
    alt: 'Designers sketching mobile app wireframes beside a laptop',
    tag: 'Design & UX',
    caption: 'Figma systems, wireframing & portfolio critiques',
  },
  {
    src: '/images/cat-data-ai.jpg',
    alt: 'Analytics dashboard and data science metrics on a laptop screen',
    tag: 'Data & AI',
    caption: 'SQL tuning, Python Pandas & applied ML workflows',
  },
];

export const MENTOR_AVATARS: Record<string, string> = {
  'm-aarav': '/images/mentor-aarav.jpg',
  'm-meera': '/images/mentor-meera.jpg',
  'm-kabir': '/images/mentor-kabir.jpg',
  'm-rohan': '/images/mentor-rohan.jpg',
  'm-priya': '/images/mentor-priya.jpg',
  'm-vikram': '/images/mentor-vikram.jpg',
  'm-ananya': '/images/mentor-ananya.jpg',
  'm-neha': '/images/mentor-neha.jpg',
  'm-ishaan': '/images/mentor-ishaan.jpg',
  'm-siddharth': '/images/mentor-siddharth.jpg',
  'm-kavya': '/images/mentor-kavya.jpg',
  'm-tanvi': '/images/mentor-tanvi.jpg',
  'm-omkar': '/images/mentor-omkar.jpg',
  'm-karthik': '/images/mentor-karthik.jpg',
  'm-divya': '/images/mentor-divya.jpg',
  'm-rhea': '/images/mentor-rhea.jpg',
  'm-arjun': '/images/mentor-arjun.jpg',
  'm-nandini': '/images/mentor-nandini.jpg',
  'm-yash': '/images/mentor-yash.jpg',
  'm-harsha': '/images/mentor-harsha.jpg',
  'm-swathi': '/images/mentor-swathi.jpg',
  'm-pranav': '/images/mentor-pranav.jpg',
  'm-lakshmi': '/images/mentor-lakshmi.jpg',
  'm-shruti': '/images/mentor-shruti.jpg',
};

export function getMemberAvatarUrl(memberId: string): string {
  return MENTOR_AVATARS[memberId] ?? '';
}

export const FEMALE_MENTOR_IDS = new Set([
  'm-meera',
  'm-priya',
  'm-ananya',
  'm-neha',
  'm-kavya',
  'm-tanvi',
  'm-divya',
  'm-rhea',
  'm-nandini',
  'm-swathi',
  'm-lakshmi',
  'm-shruti',
]);

export const CATEGORY_THUMBNAILS: Record<
  SkillCategory,
  { src: string; alt: string }
> = {
  Programming: {
    src: '/images/cat-programming.jpg',
    alt: 'Developer writing clean code on a laptop',
  },
  Design: {
    src: '/images/offer-ux-desk.jpg',
    alt: 'UX wireframes and digital design prototypes on a studio desk',
  },
  Languages: {
    src: '/images/cat-languages.jpg',
    alt: 'Students presenting and practicing communication together',
  },
  Music: {
    src: '/images/cat-music.jpg',
    alt: 'College student playing an acoustic guitar in a music studio',
  },
  Academics: {
    src: '/images/cat-academics.jpg',
    alt: 'Student studying mathematics and lecture notes at a desk',
  },
  'Data & AI': {
    src: '/images/cat-data-ai.jpg',
    alt: 'Data analytics dashboard and metrics on a laptop screen',
  },
};

export const FEMALE_CATEGORY_THUMBNAILS: Record<
  SkillCategory,
  { src: string; alt: string }
> = {
  Programming: {
    src: '/images/offer-lady-tech-1.jpg',
    alt: 'Female developer coding on a laptop in a modern workspace',
  },
  Design: {
    src: '/images/offer-mobile-ux.jpg',
    alt: 'Woman testing mobile UX wireframes on a smartphone and MacBook',
  },
  Languages: {
    src: '/images/offer-lady-speaking.jpg',
    alt: 'Woman presenting communication skills on stage',
  },
  Music: {
    src: '/images/how-learn.jpg',
    alt: 'Female student practicing and learning in a studio lounge',
  },
  Academics: {
    src: '/images/cat-academics.jpg',
    alt: 'Female student studying mathematics and notes at a sunlit desk',
  },
  'Data & AI': {
    src: '/images/offer-lady-ai.jpg',
    alt: 'Female AI engineer analyzing models on a laptop',
  },
};

const OFFER_THUMBNAILS: Record<string, { src: string; alt: string }> = {
  'off-1': {
    src: '/images/cat-programming.jpg',
    alt: 'Developer coding TypeScript and React state architecture on a laptop',
  },
  'off-2': {
    src: '/images/cat-data-ai.jpg',
    alt: 'SQL query analytics dashboard displayed on a laptop',
  },
  'off-3': {
    src: '/images/hero-workshop.jpg',
    alt: 'Software architects reviewing microservices diagrams on a laptop',
  },
  'off-4': {
    src: '/images/offer-ux-desk.jpg',
    alt: 'UI systems and Figma component wireframes sketched on a design desk',
  },
  'off-5': {
    src: '/images/offer-mobile-ux.jpg',
    alt: 'Mobile UX designer reviewing responsive screens on phone and laptop',
  },
  'off-6': {
    src: '/images/offer-lady-collab.jpg',
    alt: 'Two women practicing conversational Spanish together',
  },
  'off-7': {
    src: '/images/hero-mentoring.jpg',
    alt: 'Mentor walking through Python data pipelines on a laptop',
  },
  'off-8': {
    src: '/images/cat-music.jpg',
    alt: 'Student playing acoustic guitar chords in a studio',
  },
  'off-9': {
    src: '/images/how-exchange.jpg',
    alt: 'Students solving discrete math and graph theory problems together',
  },
  'off-10': {
    src: '/images/offer-lady-tech-1.jpg',
    alt: 'Female developer building Tailwind CSS responsive layouts on MacBook',
  },
  'off-11': {
    src: '/images/offer-lady-ai.jpg',
    alt: 'Female AI builder crafting prompt engineering workflows on laptop',
  },
  'off-12': {
    src: '/images/offer-lady-speaking.jpg',
    alt: 'Woman delivering a public speaking presentation on stage',
  },
  'off-13': {
    src: '/images/cat-music.jpg',
    alt: 'Musician practicing ear training and chord progressions on guitar',
  },
  'off-14': {
    src: '/images/cat-academics.jpg',
    alt: 'Student writing linear algebra notes beside a laptop',
  },
  'off-15': {
    src: '/images/cat-design.jpg',
    alt: 'Developer building full-stack web applications at a studio desk',
  },
  'off-16': {
    src: '/images/cat-data-ai.jpg',
    alt: 'Applied machine learning evaluation metrics on computer monitor',
  },
  'off-17': {
    src: '/images/offer-lady-tech-2.jpg',
    alt: 'Female design mentor reviewing portfolio case studies on laptop',
  },
  'off-18': {
    src: '/images/how-share.jpg',
    alt: 'Developers pairing on Docker and CI/CD workflows',
  },
  'off-19': {
    src: '/images/cat-academics.jpg',
    alt: 'Algorithms and dynamic programming study notes on desk',
  },
  'off-20': {
    src: '/images/cat-languages.jpg',
    alt: 'Students practicing technical interview communication in seminar room',
  },
  'off-21': {
    src: '/images/offer-lady-tech-1.jpg',
    alt: 'Female frontend engineer inspecting ARIA patterns and accessibility code',
  },
  'off-22': {
    src: '/images/cat-programming.jpg',
    alt: 'Backend developer writing Node.js REST API security code',
  },
  'off-23': {
    src: '/images/hero-workshop.jpg',
    alt: 'Cloud engineers reviewing Kubernetes deployment topology on laptop',
  },
  'off-24': {
    src: '/images/cat-data-ai.jpg',
    alt: 'Product analytics retention funnel dashboard on laptop',
  },
  'off-25': {
    src: '/images/offer-mobile-ux.jpg',
    alt: 'Female designer testing Figma microinteractions on mobile device',
  },
  'off-26': {
    src: '/images/hero-mentoring.jpg',
    alt: 'Mentor walking through financial modeling spreadsheets on laptop',
  },
  'off-27': {
    src: '/images/offer-lady-ai.jpg',
    alt: 'Female AI engineer building RAG pipelines on laptop',
  },
  'off-28': {
    src: '/images/cat-music.jpg',
    alt: 'Guitarist practicing fingerstyle patterns in music room',
  },
  'off-29': {
    src: '/images/how-share.jpg',
    alt: 'Backend mentor reviewing Java Spring Boot microservices over laptops',
  },
  'off-30': {
    src: '/images/offer-lady-collab.jpg',
    alt: 'Two women practicing conversational German dialogues together',
  },
  'off-31': {
    src: '/images/hero-collab.jpg',
    alt: 'Peers practicing contemporary music arrangements together',
  },
  'off-32': {
    src: '/images/offer-lady-tech-2.jpg',
    alt: 'Female AI mentor demonstrating computer vision models on laptop',
  },
  'off-33': {
    src: '/images/offer-ux-desk.jpg',
    alt: 'Design thinking research sticky notes and user interview sketches',
  },
};

export function getOfferThumbnail(
  offer: Pick<SkillOffer, 'id' | 'mentorId' | 'category'>
): { src: string; alt: string } {
  if (OFFER_THUMBNAILS[offer.id]) {
    return OFFER_THUMBNAILS[offer.id];
  }
  if (FEMALE_MENTOR_IDS.has(offer.mentorId)) {
    return FEMALE_CATEGORY_THUMBNAILS[offer.category];
  }
  return CATEGORY_THUMBNAILS[offer.category];
}

export const HOW_IT_WORKS_IMAGES = {
  share: {
    src: '/images/how-share.jpg',
    alt: 'Student mentoring and teaching a peer side by side at a laptop',
  },
  exchange: {
    src: '/images/how-exchange.jpg',
    alt: 'Peers collaborating around a laptop to exchange time credits',
  },
  learn: {
    src: '/images/how-learn.jpg',
    alt: 'Student confidently learning a new skill on a laptop',
  },
};
