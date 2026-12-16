import { useEffect, useRef, useState } from 'react';
import type { Book, SourcePage } from '../../domain/campus/books';
import { makeBook, libraryExport, libraryImport, practiceMatch } from '../../domain/campus/books';
import { getBooks, putBook, deleteBook } from '../../domain/campus/library-db';
import { cardDue, reviewCard } from '../../domain/campus/repetition';
import type { Store } from '../../ui';
import { sgtDay } from '../../domain/campus/labs';
export function useBooks() {
    const [books, setBooks] = useState<Book[]>([]), [error, setError] = useState(''), [saving, setSaving] = useState(0), [ready, setReady] = useState(false);
    const pending = useRef(0), writes = useRef<Promise<void>>(Promise.resolve());
    useEffect(() => { void getBooks().then(loaded => setBooks(current => [...current, ...loaded.filter(b => !current.some(c => c.id === b.id))])).catch(e => setError(e.message)).finally(() => setReady(true)); }, []);
    useEffect(() => {
        const guard = (event: BeforeUnloadEvent) => { if (pending.current) { event.preventDefault(); event.returnValue = ''; } };
        window.addEventListener('beforeunload', guard);
        return () => window.removeEventListener('beforeunload', guard);
    }, []);
    // Preserve edit order even when separate IndexedDB opens resolve at different
    // times. The saved indicator means the transaction completed, not just a request.
    async function persist(operation: () => Promise<void>): Promise<boolean> {
        pending.current++; setSaving(n => n + 1);
        const job = writes.current.then(operation);
        writes.current = job.catch(() => {});
        try { await job; setError(''); return true; }
        catch (e) { setError((e as Error).message); return false; }
        finally { pending.current--; setSaving(n => n - 1); }
    }
    async function save(book: Book) { setBooks(list => [book, ...list.filter(b => b.id !== book.id)]); return persist(() => putBook(book)); }
    async function remove(id: string) { if (await persist(() => deleteBook(id))) setBooks(list => list.filter(b => b.id !== id)); }
    return { books, save, remove, error, saving, ready };
}
export type Books = ReturnType<typeof useBooks>;
async function extract(file: File, onProgress: (s: string) => void): Promise<SourcePage[]> {
    if (file.size > 30000000)
        throw Error('This file exceeds 30 MB. Import one chapter at a time.');
    if (/\.pdf$/i.test(file.name)) {
        const pdf = await import('pdfjs-dist');
        pdf.GlobalWorkerOptions.workerSrc = new URL('vendor/pdf/pdf.worker.mjs', document.baseURI).href;
        const base = new URL('vendor/pdf/', document.baseURI).href;
        const loading = pdf.getDocument({ data: new Uint8Array(await file.arrayBuffer()), cMapUrl: base + 'cmaps/', cMapPacked: true, standardFontDataUrl: base + 'standard_fonts/', wasmUrl: base + 'wasm/' });
        const pdfDoc = await loading.promise;
        try {
            if (pdfDoc.numPages > 500)
                throw Error('This PDF has more than 500 pages. Import smaller sections.');
            const pages: SourcePage[] = [];
            let chars = 0;
            for (let n = 1; n <= pdfDoc.numPages; n++) {
                onProgress(`Extracting page ${n} of ${pdfDoc.numPages}…`);
                const page = await pdfDoc.getPage(n), content = await page.getTextContent();
                const text = content.items.map(item => 'str' in item ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('');
                chars += text.length;
                if (chars > 2000000)
                    throw Error('Extracted text exceeds 2 million characters. Split the textbook.');
                pages.push({ number: n, text });
                page.cleanup();
            }
            return pages;
        }
        finally {
            await loading.destroy();
        }
    }
    if (!/\.(md|markdown|txt)$/i.test(file.name))
        throw Error('Choose a PDF, Markdown or text file.');
    return [{ number: 1, text: await file.text() }];
}
export function LibraryShelf({ library, store, review = false }: {
    library: Books;
    store: Store;
    review?: boolean;
}) {
    const { books, save, remove, error } = library;
    const [active, setActive] = useState(store.progress.draft['library:last'] || ''), [chapter, setChapter] = useState(store.progress.draft['library:chapter'] || ''), [query, setQuery] = useState(''), [shelf, setShelf] = useState(''), [message, setMessage] = useState(''), [busy, setBusy] = useState(false), [paste, setPaste] = useState(''), [answer, setAnswer] = useState(''), [revealed, setRevealed] = useState(false);
    const book = books.find(b => b.id === active), selected = book?.chapters.find(c => c.id === chapter) || book?.chapters[0];
    const queue = books.flatMap(b => b.cards.filter(c => cardDue(c)).map(card => ({ book: b, card }))), current = queue[0];
    async function importFile(file: File) { setBusy(true); try {
        const pages = await extract(file, setMessage), next = await makeBook(file.name, pages, shelf || 'My shelf');
        if (books.some(b => b.id === next.id)) {
            setMessage('Matching extracted text is already on your shelf. Your notes and cards were kept.');
            setActive(next.id);
            return;
        }
        next.original = file;
        if (!await save(next)) throw Error('Import remains in memory. Export your library before leaving.');
        setActive(next.id);
        setChapter(next.chapters[0]?.id || '');
        store.update({ draft: { 'library:last': next.id, 'library:chapter': next.chapters[0]?.id || '' } });
        setMessage(`Imported ${next.pages.length} page(s), ${next.chapters.length} source sections and ${next.cards.length} draft cards. Review cards before using them.`);
    }
    catch (e) {
        setMessage((e as Error).message);
    }
    finally {
        setBusy(false);
    } }
    function exportBooks() { store.download('orbit-private-library.json', libraryExport(books), 'application/json'); }
    async function rate(n: number) { if (!current)
        return; try {
        const updated = reviewCard(current.card, n);
        if (!await save({ ...current.book, cards: current.book.cards.map(c => c.id === updated.id ? updated : c) })) return;
        store.update({ practiceDays: [...new Set([...(store.progress.practiceDays || []), sgtDay()])] });
        setAnswer('');
        setRevealed(false);
        setMessage('FSRS review saved. Next due: ' + new Date(String(updated.fsrs?.due)).toLocaleString('en-SG', { timeZone: 'Asia/Singapore' }));
    }
    catch (e) {
        setMessage((e as Error).message);
    } }
    if (review)
        return <section className="card"><span className="eyebrow">SCHOOL / FSRS FLASHCARD PRACTICE</span><h2>Recall before rereading.</h2><p>{queue.length} approved cards ready. Draft cards need your review in the library first.</p>{current ? <><span className="pill">{current.book.title}</span><h3>{current.card.question}</h3><label className="field">Your recall answer<textarea aria-label="Textbook recall answer" value={answer} onChange={e => setAnswer(e.target.value)}/></label><button className="secondary" disabled={!answer.trim()} onClick={() => setRevealed(true)}>Reveal source answer</button>{revealed && <><p className="source-answer">{current.card.answer}</p><p>{answer.trim().toLocaleLowerCase() === current.card.answer.trim().toLocaleLowerCase() ? '✓ Your answer matches the source term.' : 'Compare your answer with the source term, then rate your recall.'}</p><p>Rate your recall honestly. The scheduler does not grade your explanation.</p><div className="actions">{['Again', 'Hard', 'Good', 'Easy'].map((label, i) => <button key={label} onClick={() => void rate(i + 1)}>{label}</button>)}</div></>}</> : <p>No approved cards are due. Import a chapter or review a draft card to begin.</p>}{message && <p role="status">{message}</p>}{error && <p role="alert">{error}</p>}</section>;
    return <><div className="library-toolbar"><label className="primary import-label">Import PDF / Markdown / notes<input type="file" accept=".pdf,.md,.markdown,.txt" aria-label="Import textbook" disabled={busy || !library.ready} onChange={e => { const file = e.target.files?.[0]; if (file)
        void importFile(file); e.target.value = ''; }}/></label><button onClick={exportBooks}>Export library backup</button><label className="secondary import-label">Restore library<input type="file" accept=".json" aria-label="Restore library backup" onChange={async (e) => { const file = e.target.files?.[0]; if (!file)
        return; try {
        const incoming = libraryImport(await file.text());
        for (const b of incoming) {
            if (!books.some(x => x.id === b.id))
                if (!await save(b)) throw Error('Some restored books remain in memory. Export before leaving.');
        }
        setMessage('Library restored. Existing source notes were preserved.');
    }
    catch (err) {
        setMessage((err as Error).message);
    } e.target.value = ''; }}/></label></div>
 <p className="notice">Files are extracted and stored in this browser, never uploaded. Library backups include extracted text, notes and FSRS cards; original PDF bytes stay on this device. Game/journal backups are separate. Scanned pages need OCR before import.</p>
 <details className="card"><summary>Paste a note or Markdown chapter</summary><textarea aria-label="Paste source notes" value={paste} onChange={e => setPaste(e.target.value)} rows={5}/><button disabled={busy || !library.ready} onClick={() => void importFile(new File([paste], 'My notes.md', { type: 'text/markdown' }))}>Add pasted notes</button></details>
 {message && <p role="status" className="notice">{message}</p>}{error && <p role="alert" className="notice">{error}</p>}
 <small className="library-save-state" role="status">{!library.ready ? 'Opening private library…' : library.saving ? 'Saving private library…' : error ? 'Unsaved changes remain in memory; export them.' : books.length ? 'Saved on this device' : 'Your library is private to this browser'}</small><div className="search-row"><input type="search" aria-label="Search my textbooks" placeholder="Search title, tags or source text…" value={query} onChange={e => setQuery(e.target.value)}/><select aria-label="Library shelf filter" value={shelf} onChange={e => setShelf(e.target.value)}><option value="">All shelves</option>{[...new Set(books.map(b => b.shelf))].map(s => <option key={s}>{s}</option>)}</select></div>
 <div className="library-layout"><aside className="book-shelves">{books.filter(b => (!shelf || b.shelf === shelf) && `${b.title} ${b.tags.join(' ')} ${b.pages.map(p => p.text).join(' ')}`.toLowerCase().includes(query.toLowerCase())).map(b => <button className={'book-spine ' + (active === b.id ? 'selected' : '')} key={b.id} onClick={() => { setActive(b.id); setChapter(b.chapters[0]?.id || ''); store.update({ draft: { 'library:last': b.id, 'library:chapter': b.chapters[0]?.id || '' } }); }}><span>▤</span><b>{b.title}</b><small>{b.shelf} · {b.chapters.length} sections · {b.cards.filter(c => c.approved).length} approved cards</small></button>)}{!books.length && <p>Your own textbooks belong here. Import one to make your first shelf.</p>}</aside>
 {book && selected ? <article className="card source-reader"><div className="two-grid"><label className="field">Book title<input aria-label="Book title" value={book.title} onChange={e => void save({ ...book, title: e.target.value })}/></label><label className="field">Shelf / folder<input aria-label="Book shelf" value={book.shelf} onChange={e => void save({ ...book, shelf: e.target.value })}/></label></div><label className="field">Tags, separated by commas<input key={book.id} defaultValue={book.tags.join(', ')} onBlur={e => void save({ ...book, tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}/></label><label className="field">Source section<select aria-label="Source section" value={selected.id} onChange={e => { setChapter(e.target.value); store.update({ draft: { 'library:chapter': e.target.value } }); }}>{book.chapters.map(c => <option value={c.id} key={c.id}>{c.title} · p{c.pageStart}–{c.pageEnd}</option>)}</select></label><h2>{selected.title}</h2>{book.original && /\.pdf$/i.test(book.filename) && <button onClick={() => { const url = URL.createObjectURL(book.original!); window.open(url + '#page=' + selected.pageStart, '_blank', 'noopener,noreferrer'); setTimeout(() => URL.revokeObjectURL(url), 60000); }}>Open original PDF at this page ↗</button>}<small>Original extraction · pages {selected.pageStart}–{selected.pageEnd}</small><pre className="source-text">{selected.text}</pre><label className="field">My source notes<textarea aria-label="My source notes" value={book.notes[selected.id] || ''} onChange={e => void save({ ...book, notes: { ...book.notes, [selected.id]: e.target.value } })} rows={4}/></label><h3>Source-derived study drafts</h3><p>Cloze questions are extracted from this section. Check wording and context, then approve. They are not AI-verified facts.</p>{book.cards.filter(c => c.chunkId === selected.id).map(c => <div className="draft-card" key={c.id}><label>Question<textarea aria-label="Draft card question" value={c.question} onChange={e => void save({ ...book, cards: book.cards.map(x => x.id === c.id ? { ...c, question: e.target.value, approved: false, fsrs: undefined, history: [] } : x) })}/></label><label>Answer<input aria-label="Draft card answer" value={c.answer} onChange={e => void save({ ...book, cards: book.cards.map(x => x.id === c.id ? { ...c, answer: e.target.value, approved: false, fsrs: undefined, history: [] } : x) })}/></label><label><input type="checkbox" checked={c.approved} aria-label="Approve source card" onChange={e => void save({ ...book, cards: book.cards.map(x => x.id === c.id ? { ...c, approved: e.target.checked } : x) })}/> I checked this card against the source</label>{(c.fsrs || c.history.length > 0) && <button onClick={() => void save({ ...book, cards: book.cards.map(x => x.id === c.id ? { ...c, fsrs: undefined, history: [] } : x) })}>Reset review schedule</button>}</div>)}<div className="actions"><a className="primary" href={'#labs' + (practiceMatch(selected.text) ? '/' + practiceMatch(selected.text) : '')}>{practiceMatch(selected.text) ? 'Try related coding practice →' : 'Browse coding missions →'}</a><a href="#campus/review">Review approved cards →</a><button onClick={() => { if (confirm('Remove this book and its local notes/cards? Export a library backup first if you want to keep them.')) {
        void remove(book.id);
        setActive('');
    } }}>Remove source</button></div><p className="muted">Coding practice is matched by keywords to reviewed exercises. It is not automatically validated as an exercise from this textbook.</p></article> : <article className="card"><h2>A library for your material.</h2><p>Choose a book to read its source sections, annotate it, organise its shelf, and turn checked cards into FSRS review.</p></article>}</div></>;
}
