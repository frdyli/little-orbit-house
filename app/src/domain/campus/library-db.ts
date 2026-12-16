import type { Book } from './books';
const database = 'orbit-private-library-v1';
async function open(): Promise<IDBDatabase> { return new Promise((resolve, reject) => { const r = indexedDB.open(database, 1); r.onupgradeneeded = () => r.result.createObjectStore('books', { keyPath: 'id' }); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(Error('Private library storage is unavailable. Export your library before leaving.')); }); }
export async function getBooks(): Promise<Book[]> { const db = await open(); try {
    return await new Promise((resolve, reject) => { const tx = db.transaction('books', 'readonly'), r = tx.objectStore('books').getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
}
finally {
    db.close();
} }
export async function putBook(book: Book): Promise<void> { const db = await open(); try {
    await new Promise<void>((resolve, reject) => { const tx = db.transaction('books', 'readwrite'); tx.objectStore('books').put(book); tx.oncomplete = () => resolve(); tx.onabort = () => reject(Error('Library storage is full or unavailable. This copy stays in memory; export it now.')); tx.onerror = () => reject(tx.error); });
}
finally {
    db.close();
} }
export async function deleteBook(id: string): Promise<void> { const db = await open(); try {
    await new Promise<void>((resolve, reject) => { const tx = db.transaction('books', 'readwrite'); tx.objectStore('books').delete(id); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); });
}
finally {
    db.close();
} }
