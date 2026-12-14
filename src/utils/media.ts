import type { SkillCategory } from '../types/skillswap';

export const HERO_IMAGE = {
  src: '/images/hero-collab.jpg',
  alt: 'Diverse college students collaborating and learning together around a laptop in a modern campus workspace',
};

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
};

export function getMemberAvatarUrl(memberId: string): string {
  return MENTOR_AVATARS[memberId] ?? '';
}

export const CATEGORY_THUMBNAILS: Record<
  SkillCategory,
  { src: string; alt: string }
> = {
  Programming: {
    src: '/images/cat-programming.jpg',
    alt: 'Developer writing clean code on a laptop',
  },
  Design: {
    src: '/images/cat-design.jpg',
    alt: 'Designer creating digital interface layouts in a modern studio',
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
    alt: 'Data scientist analyzing charts and models on a computer',
  },
};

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
