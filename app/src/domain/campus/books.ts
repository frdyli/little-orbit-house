export interface SourcePage {
    number: number;
    text: string;
}
export interface StudyCard {
    id: string;
    chunkId: string;
    question: string;
    answer: string;
    approved: boolean;
    fsrs?: Record<string, unknown>;
    history: {
        at: string;
        rating: number;
    }[];
}
export interface Chapter {
    id: string;
    title: string;
    text: string;
    pageStart: number;
    pageEnd: number;
    terms: string[];
}
export interface Book {
    id: string;
    title: string;
    filename: string;
    shelf: string;
    tags: string[];
    importedAt: string;
    pages: SourcePage[];
    chapters: Chapter[];
    cards: StudyCard[];
    notes: Record<string, string>;
    original?: Blob;
}
const stop = new Set('these those their there where which about would should could other before after using following between through because chapter section example function return value values'.split(' '));
export function terms(text: string): string[] { return [...new Set((text.match(/[\p{L}][\p{L}\p{N}_-]{4,}/gu) || []).filter(s => !stop.has(s.toLowerCase())))].slice(0, 12); }
export function chunkPages(pages: SourcePage[]): Chapter[] {
    const result: Chapter[] = [];
    let buffer = '', title = 'Opening notes', start = 1, end = 1;
    const flush = () => { if (buffer.trim())
        result.push({ id: 'chapter-' + result.length, title, text: buffer.trim(), pageStart: start, pageEnd: end, terms: terms(buffer) }); buffer = ''; };
    for (const page of pages) {
        if (!Number.isInteger(page.number) || typeof page.text !== 'string')
            throw Error('Invalid source page.');
        for (const paragraph of page.text.replace(/\r/g, '').split(/\n\s*\n|(?=^#{1,4}\s)/m)) {
            const heading = paragraph.match(/^#{1,4}\s+(.+?)(?:\n|$)/);
            if (heading) {
                flush();
                title = heading[1].trim();
                start = page.number;
            }
            const pieces: string[] = [];
            let offset = 0;
            while (offset < paragraph.length) {
                let end = Math.min(paragraph.length, offset + 1400);
                if (end < paragraph.length) {
                    const split = paragraph.lastIndexOf(' ', end);
                    if (split > offset + 700)
                        end = split + 1;
                }
                pieces.push(paragraph.slice(offset, end));
                offset = end;
            }
            for (const piece of pieces) {
                if (buffer.length + piece.length > 1700) {
                    flush();
                    start = page.number;
                }
                if (!buffer)
                    start = page.number;
                buffer += (buffer ? '\n\n' : '') + piece;
                end = page.number;
            }
        }
    }
    flush();
    return result;
}
export function draftCards(bookId: string, chapters: Chapter[]): StudyCard[] {
    return chapters.slice(0, 200).flatMap(ch => {
        const sentence = ch.text.split(/(?<=[.!?。])\s+|\n/).map(s => s.replace(/^#+\s*/, '')).find(s => s.length >= 35 && s.length <= 450), word = sentence && terms(sentence).find(w => w.length >= 6);
        if (!sentence || !word)
            return [];
        return [{ id: `${bookId}:${ch.id}`, chunkId: ch.id, question: sentence.replace(word, '_____'), answer: word, approved: false, history: [] }];
    });
}
export async function makeBook(filename: string, pages: SourcePage[], shelf = 'My shelf'): Promise<Book> {
    const text = pages.map(p => p.text).join('\n');
    if (text.trim().length < 30)
        throw Error('No usable text was found. Scanned PDFs need OCR before import; OCR is not included.');
    if (text.length > 2000000)
        throw Error('Extracted text exceeds the 2 million character limit. Import chapters separately.');
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    const id = 'book-' + [...new Uint8Array(hash)].map(n => n.toString(16).padStart(2, '0')).join('').slice(0, 24), chapters = chunkPages(pages);
    return { id, title: filename.replace(/\.(pdf|md|markdown|txt)$/i, ''), filename, shelf: shelf.trim() || 'My shelf', tags: [], importedAt: new Date().toISOString(), pages, chapters, cards: draftCards(id, chapters), notes: {} };
}
export function validBook(v: unknown): v is Book { if (!v || typeof v !== 'object')
    return false; const b = v as Book; return typeof b.id === 'string' && /^book-[a-f0-9]{24}$/.test(b.id) && ['title', 'filename', 'shelf', 'importedAt'].every(k => typeof (b as unknown as Record<string, unknown>)[k] === 'string') && Array.isArray(b.tags) && b.tags.every(t => typeof t === 'string') && Array.isArray(b.pages) && b.pages.every(p => Number.isInteger(p.number) && p.number > 0 && typeof p.text === 'string') && b.pages.reduce((n, p) => n + p.text.length, 0) <= 2000000 && Array.isArray(b.chapters) && b.chapters.every(c => typeof c.id === 'string' && typeof c.title === 'string' && typeof c.text === 'string' && Number.isInteger(c.pageStart) && Number.isInteger(c.pageEnd) && Array.isArray(c.terms) && c.terms.every(t => typeof t === 'string')) && Array.isArray(b.cards) && b.cards.every(c => typeof c.id === 'string' && b.chapters.some(ch => ch.id === c.chunkId) && typeof c.question === 'string' && typeof c.answer === 'string' && typeof c.approved === 'boolean' && Array.isArray(c.history) && c.history.every(h => Number.isFinite(Date.parse(h.at)) && [1, 2, 3, 4].includes(h.rating))) && !!b.notes && typeof b.notes === 'object' && Object.values(b.notes).every(n => typeof n === 'string'); }
export function libraryExport(books: Book[]): string { return JSON.stringify({ schemaVersion: 1, kind: 'orbit-private-library', books: books.map(({ original: _, ...b }) => b) }, null, 2); }
export function libraryImport(raw: string): Book[] { if (raw.length > 25000000)
    throw Error('Library backup exceeds 25 MB.'); const p = JSON.parse(raw); if (p.kind !== 'orbit-private-library' || p.schemaVersion !== 1 || !Array.isArray(p.books) || !p.books.every(validBook))
    throw Error('Invalid library backup. Nothing was imported.'); return p.books; }
export function practiceMatch(text: string): string { if (/idempoten|retry|duplicate/i.test(text))
    return 'dedupe'; if (/sql|join|revenue/i.test(text))
    return 'sql-revenue'; if (/gradient|regression|learning rate/i.test(text))
    return 'gradient'; if (/graph|breadth|bfs/i.test(text))
    return 'bfs'; if (/temporal|consisten|authori[sz]ed update/i.test(text))
    return 'temporal'; return ''; }
