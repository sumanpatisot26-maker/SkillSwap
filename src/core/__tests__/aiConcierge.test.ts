import { describe, it, expect } from 'vitest';
import { createInitialState } from '../skillSwapEngine';
import { buildPromoVideoDeck, recommendBestOffers } from '../aiConcierge';
import { splitIntoSpeechChunks } from '../../utils/speech';

const NOW = 1_765_700_000_000;

describe('AI Voice Concierge & Video Promo Engine', () => {
  it('recommends regional best mentors when user asks for a city like Chennai or Mumbai', () => {
    const state = createInitialState(NOW);
    const chennaiRes = recommendBestOffers(
      state,
      'm-aarav',
      'Find the best mentor in Chennai',
      'Pune',
      NOW
    );

    expect(chennaiRes.detectedCity).toBe('Chennai');
    expect(chennaiRes.matches.length).toBeGreaterThan(0);
    expect(chennaiRes.matches[0].mentor.location).toBe('Chennai');
    expect(chennaiRes.spokenReply).toContain('Chennai');

    const mumbaiRes = recommendBestOffers(
      state,
      'm-aarav',
      'Best React or Design mentor in Mumbai',
      'Pune',
      NOW
    );
    expect(mumbaiRes.detectedCity).toBe('Mumbai');
    expect(mumbaiRes.matches.length).toBeGreaterThan(0);
    expect(mumbaiRes.matches[0].mentor.location).toBe('Mumbai');
  });

  it('never recommends the active learner own skill offers', () => {
    const state = createInitialState(NOW);
    const res = recommendBestOffers(
      state,
      'm-rohan',
      'Find best Programming mentor in Pune',
      'Pune',
      NOW
    );

    expect(res.matches.every((m) => m.offer.mentorId !== 'm-rohan')).toBe(true);
  });

  it('builds a 4-scene AI promo advertisement deck grounded in live regional data', () => {
    const state = createInitialState(NOW);
    const deck = buildPromoVideoDeck(state, 'Chennai', 'All', 'm-aarav', NOW);

    expect(deck.scenes).toHaveLength(4);
    expect(deck.totalDurationSec).toBe(24);
    expect(deck.scenes[1].mentor?.location).toBe('Chennai');
    expect(deck.featuredMatches.length).toBeGreaterThan(0);
  });

  it('splits spoken narration cleanly into complete sentences without breaking full names', () => {
    const chunks = splitIntoSpeechChunks(
      'Best match in Chennai is Lakshmi Narayanan, rated 4.9 stars for Deep Learning & Computer Vision Basics, with 3 open slots available. It costs 4 cr.'
    );
    expect(chunks.length).toBe(2);
    expect(chunks[0]).toContain('Lakshmi Narayanan');
    expect(chunks[0]).toContain('Deep Learning and Computer Vision Basics');
    expect(chunks[1]).toBe('It costs 4 credits.');
  });
});
