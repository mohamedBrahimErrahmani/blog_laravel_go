import { useRef, useState } from 'react';

import { MarkdownBody } from '@/components/MarkdownBody';

interface MarkdownEditorProps {
    id?: string;
    name: string;
    rows?: number;
    required?: boolean;
    placeholder?: string;
    defaultValue?: string;
    value?: string;
    onChange?: (next: string) => void;
    error?: string;
}

const TOOLBAR_ACTIONS = [
    { label: 'B', title: 'Bold', before: '**', after: '**', placeholder: 'bold text' },
    { label: 'I', title: 'Italic', before: '*', after: '*', placeholder: 'italic text' },
    { label: '</>', title: 'Inline code', before: '`', after: '`', placeholder: 'code' },
    { label: 'Code Block', title: 'Fenced code block', before: '\n```go\n', after: '\n```\n', placeholder: '// code' },
    { label: 'Quote', title: 'Blockquote', before: '\n> ', after: '', placeholder: 'quoted text' },
    { label: 'Link', title: 'Link', before: '[', after: '](https://)', placeholder: 'link text' },
];

export function MarkdownEditor({
    id,
    name,
    rows = 6,
    required = false,
    placeholder = 'Write using Markdown (**bold**, `code`, ```go ... ```)...',
    defaultValue = '',
    value,
    onChange,
    error,
}: MarkdownEditorProps) {
    const [tab, setTab] = useState<'write' | 'preview'>('write');
    const [internalValue, setInternalValue] = useState(defaultValue);
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    const currentValue = value !== undefined ? value : internalValue;

    function handleChange(next: string) {
        if (value === undefined) {
            setInternalValue(next);
        }
        onChange?.(next);
    }

    function applySnippet(before: string, after: string, fallback: string) {
        const el = textareaRef.current;
        if (!el) return;

        const start = el.selectionStart ?? currentValue.length;
        const end = el.selectionEnd ?? currentValue.length;
        const selected = currentValue.slice(start, end) || fallback;
        const next = currentValue.slice(0, start) + before + selected + after + currentValue.slice(end);
        handleChange(next);
        setTab('write');

        requestAnimationFrame(() => {
            el.focus();
            const cursorStart = start + before.length;
            el.setSelectionRange(cursorStart, cursorStart + selected.length);
        });
    }

    return (
        <div className="overflow-hidden rounded-xl border border-zinc-300/90 bg-white shadow-2xs transition focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 dark:border-zinc-700/90 dark:bg-zinc-950">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200/80 bg-zinc-50/80 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={() => setTab('write')}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                            tab === 'write'
                                ? 'bg-zinc-900 text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900'
                                : 'text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800'
                        }`}
                    >
                        Write
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('preview')}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                            tab === 'preview'
                                ? 'bg-zinc-900 text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900'
                                : 'text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-400 dark:hover:bg-zinc-800'
                        }`}
                    >
                        Preview
                    </button>
                </div>

                {tab === 'write' && (
                    <div className="flex flex-wrap items-center gap-1">
                        {TOOLBAR_ACTIONS.map((action) => (
                            <button
                                key={action.title}
                                type="button"
                                title={action.title}
                                onClick={() => applySnippet(action.before, action.after, action.placeholder)}
                                className="rounded-md px-2 py-1 font-mono text-[11px] font-medium text-zinc-600 transition hover:bg-zinc-200/80 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                            >
                                {action.label}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <textarea
                ref={textareaRef}
                id={id}
                name={name}
                rows={rows}
                required={required}
                value={currentValue}
                onChange={(e) => handleChange(e.target.value)}
                placeholder={placeholder}
                className={`block w-full resize-y border-0 bg-transparent px-4 py-3 font-mono text-sm leading-6 text-zinc-900 placeholder:text-zinc-400 focus:ring-0 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
                    tab === 'preview' ? 'hidden' : ''
                }`}
            />

            {tab === 'preview' && (
                <div className="min-h-36 bg-zinc-50/40 p-4 dark:bg-zinc-950/60">
                    {currentValue.trim() ? (
                        <MarkdownBody content={currentValue} />
                    ) : (
                        <p className="text-sm text-zinc-400 italic dark:text-zinc-500">Nothing to preview yet.</p>
                    )}
                </div>
            )}

            {error && (
                <p className="border-t border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-600 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-400">
                    {error}
                </p>
            )}
        </div>
    );
}
