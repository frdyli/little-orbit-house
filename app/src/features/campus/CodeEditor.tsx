import { useEffect, useRef } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { sql } from '@codemirror/lang-sql';
import type { Language } from '../../domain/campus/labs';
export function CodeEditor({ code, onChange, language }: {
    code: string;
    onChange: (value: string) => void;
    language: Language;
}) {
    const syncing = useRef(false);
    const host = useRef<HTMLDivElement>(null), view = useRef<EditorView | null>(null), callback = useRef(onChange);
    callback.current = onChange;
    useEffect(() => { const editor = new EditorView({ parent: host.current!, doc: code, extensions: [basicSetup, language === 'python' ? python() : language === 'sql' ? sql() : javascript(), EditorView.contentAttributes.of({ 'aria-label': 'Code editor' }), EditorView.updateListener.of(v => { if (v.docChanged && !syncing.current)
                callback.current(v.state.doc.toString()); }), EditorView.theme({ '&': { fontSize: '13px', backgroundColor: '#fffdf5' }, '.cm-content': { fontFamily: 'ui-monospace,monospace', minHeight: '220px' }, '.cm-scroller': { overflow: 'auto' }, '.cm-gutters': { backgroundColor: '#eeeedf', color: '#7b866d' } })] }); view.current = editor; return () => { editor.destroy(); view.current = null; }; }, [language]);
    useEffect(() => { const e = view.current; if (e && e.state.doc.toString() !== code) {
        syncing.current = true;
        try { e.dispatch({ changes: { from: 0, to: e.state.doc.length, insert: code } }); }
        finally { syncing.current = false; }
    } }, [code, language]);
    return <div className="code-editor" ref={host}/>;
}
