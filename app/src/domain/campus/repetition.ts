import { createEmptyCard, fsrs, Rating } from 'ts-fsrs';
import type { StudyCard } from './books';
export function reviewCard(card: StudyCard, rating: number, at = new Date()): StudyCard {
    if (!card.approved)
        throw Error('Review and approve this source-derived card first.');
    if (![1, 2, 3, 4].includes(rating))
        throw Error('Choose a valid recall rating.');
    const saved = card.fsrs;
    const c = { ...createEmptyCard(at), ...(saved || {}), due: new Date(String(saved?.due || at.toISOString())), ...(saved?.last_review ? { last_review: new Date(String(saved.last_review)) } : {}) };
    if (!Number.isFinite(c.due.getTime()) || !Number.isFinite(Number(c.stability)))
        throw Error('This card schedule is invalid. Reset it from the source card.');
    const next = fsrs({ enable_fuzz: false }).repeat(c, at)[rating as Rating.Again | Rating.Hard | Rating.Good | Rating.Easy].card;
    return { ...card, fsrs: JSON.parse(JSON.stringify(next)), history: [...card.history, { at: at.toISOString(), rating }] };
}
export function cardDue(card: StudyCard, now = Date.now()): boolean { return card.approved && (!card.fsrs || Date.parse(String(card.fsrs.due)) <= now); }
