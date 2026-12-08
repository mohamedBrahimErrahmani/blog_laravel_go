import { Fragment, useState, type ReactNode } from 'react';

import { IconCheck, IconCopy } from '@/components/Icons';

interface MarkdownBodyProps {
    content: string;
    className?: string;
}

function CodeBlock({ language, code }: { language: string; code: string }) {
    const [copied, setCopied] = useState(false);

    function handleCopy() {
        void navigator.clipboard?.writeText(code).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        });
    }

    return (
        <div className="my-4 overflow-hidden rounded-xl border border-zinc-200/90 bg-zinc-950 text-zinc-100 shadow-xs dark:border-zinc-800">
            <div className="flex items-center justify-between border-b border-zinc-800/90 bg-zinc-900/90 px-3.5 py-2 text-xs text-zinc-400">
                <div className="flex items-center gap-2.5">
                    <span className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="size-2.5 rounded-full bg-zinc-700" />
                        <span className="size-2.5 rounded-full bg-zinc-700" />
                        <span className="size-2.5 rounded-full bg-zinc-700" />
                    </span>
                    <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[11px] text-zinc-300 lowercase">
                        {language || 'text'}
                    </span>
                </div>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
                >
                    {copied ? <IconCheck className="size-3.5 text-emerald-400" /> : <IconCopy className="size-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-zinc-100">
                <code>{code}</code>
            </pre>
        </div>
    );
}

function isSafeUrl(href: string): boolean {
    const trimmed = href.trim().toLowerCase();
    return trimmed.startsWith('https://') || trimmed.startsWith('http://') || trimmed.startsWith('/');
}

function renderInline(text: string): ReactNode[] {
    const pattern = /(`[^`]+`|\*\*[^*]+\*\*|~~[^~]+~~|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
    const nodes: ReactNode[] = [];
    let lastIndex = 0;
    let key = 0;

    for (const match of text.matchAll(pattern)) {
        const idx = match.index ?? 0;
        if (idx > lastIndex) {
            nodes.push(<Fragment key={key++}>{text.slice(lastIndex, idx)}</Fragment>);
        }

        const token = match[0];
        if (token.startsWith('`') && token.endsWith('`')) {
            nodes.push(
                <code
                    key={key++}
                    className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[0.85em] text-indigo-700 ring-1 ring-zinc-200/80 ring-inset dark:bg-zinc-800/90 dark:text-indigo-300 dark:ring-zinc-700/80"
                >
                    {token.slice(1, -1)}
                </code>,
            );
        } else if (token.startsWith('**') && token.endsWith('**')) {
            nodes.push(
                <strong key={key++} className="font-semibold text-zinc-900 dark:text-zinc-100">
                    {token.slice(2, -2)}
                </strong>,
            );
        } else if (token.startsWith('~~') && token.endsWith('~~')) {
            nodes.push(
                <del key={key++} className="text-zinc-400">
                    {token.slice(2, -2)}
                </del>,
            );
        } else if (token.startsWith('*') && token.endsWith('*')) {
            nodes.push(<em key={key++}>{token.slice(1, -1)}</em>);
        } else if (token.startsWith('[')) {
            const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
            if (linkMatch && isSafeUrl(linkMatch[2])) {
                const isExternal = linkMatch[2].startsWith('http');
                nodes.push(
                    <a
                        key={key++}
                        href={linkMatch[2]}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer nofollow' : undefined}
                        className="font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-3 transition hover:text-indigo-500 dark:text-indigo-400 dark:decoration-indigo-700"
                    >
                        {linkMatch[1]}
                    </a>,
                );
            } else {
                nodes.push(<Fragment key={key++}>{token}</Fragment>);
            }
        }

        lastIndex = idx + token.length;
    }

    if (lastIndex < text.length) {
        nodes.push(<Fragment key={key++}>{text.slice(lastIndex)}</Fragment>);
    }

    return nodes;
}

export function stripMarkdownPreview(content: string): string {
    return content
        .replace(/```[\s\S]*?```/g, ' [code] ')
        .replace(/`([^`]+)`/g, '$1')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/^>\s?/gm, '')
        .replace(/[*_~]+/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

export function MarkdownBody({ content, className = '' }: MarkdownBodyProps) {
    const normalized = content.replace(/\r\n/g, '\n');
    const lines = normalized.split('\n');
    const blocks: ReactNode[] = [];

    let i = 0;
    let key = 0;

    while (i < lines.length) {
        const line = lines[i];

        if (line.trim() === '') {
            i++;
            continue;
        }

        const fenceMatch = /^```([a-zA-Z0-9_+-]*)\s*$/.exec(line.trim());
        if (fenceMatch) {
            const lang = fenceMatch[1];
            const codeLines: string[] = [];
            i++;
            while (i < lines.length && !lines[i].trim().startsWith('```')) {
                codeLines.push(lines[i]);
                i++;
            }
            if (i < lines.length) i++;
            blocks.push(<CodeBlock key={key++} language={lang} code={codeLines.join('\n')} />);
            continue;
        }

        const headingMatch = /^(#{1,3})\s+(.+)$/.exec(line);
        if (headingMatch) {
            const level = headingMatch[1].length;
            const headingClass =
                level === 1
                    ? 'mt-5 mb-2 font-serif text-2xl font-normal tracking-tight text-zinc-900 dark:text-zinc-100'
                    : level === 2
                      ? 'mt-4 mb-2 text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100'
                      : 'mt-3 mb-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100';
            blocks.push(
                <div key={key++} className={headingClass}>
                    {renderInline(headingMatch[2])}
                </div>,
            );
            i++;
            continue;
        }

        if (/^(-{3,}|\*{3,})$/.test(line.trim())) {
            blocks.push(<hr key={key++} className="my-5 border-zinc-200 dark:border-zinc-800" />);
            i++;
            continue;
        }

        if (line.startsWith('>')) {
            const quoteLines: string[] = [];
            while (i < lines.length && lines[i].startsWith('>')) {
                quoteLines.push(lines[i].replace(/^>\s?/, ''));
                i++;
            }
            blocks.push(
                <blockquote
                    key={key++}
                    className="my-3.5 rounded-r-xl border-l-3 border-indigo-500 bg-indigo-50/40 py-2.5 pr-4 pl-4 text-sm text-zinc-600 italic dark:border-indigo-400 dark:bg-indigo-950/25 dark:text-zinc-300"
                >
                    {quoteLines.map((ql, idx) => (
                        <p key={idx} className={idx > 0 ? 'mt-1' : ''}>
                            {renderInline(ql)}
                        </p>
                    ))}
                </blockquote>,
            );
            continue;
        }

        if (/^[-*]\s+/.test(line)) {
            const items: string[] = [];
            while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
                items.push(lines[i].replace(/^[-*]\s+/, ''));
                i++;
            }
            blocks.push(
                <ul key={key++} className="my-2.5 list-disc space-y-1.5 pl-5 text-[15px] leading-7">
                    {items.map((item, idx) => (
                        <li key={idx}>{renderInline(item)}</li>
                    ))}
                </ul>,
            );
            continue;
        }

        if (/^\d+\.\s+/.test(line)) {
            const items: string[] = [];
            while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
                items.push(lines[i].replace(/^\d+\.\s+/, ''));
                i++;
            }
            blocks.push(
                <ol key={key++} className="my-2.5 list-decimal space-y-1.5 pl-5 text-[15px] leading-7">
                    {items.map((item, idx) => (
                        <li key={idx}>{renderInline(item)}</li>
                    ))}
                </ol>,
            );
            continue;
        }

        const paraLines: string[] = [];
        while (
            i < lines.length &&
            lines[i].trim() !== '' &&
            !lines[i].trim().startsWith('```') &&
            !/^(#{1,3})\s+/.test(lines[i]) &&
            !lines[i].startsWith('>') &&
            !/^[-*]\s+/.test(lines[i]) &&
            !/^\d+\.\s+/.test(lines[i])
        ) {
            paraLines.push(lines[i]);
            i++;
        }
        blocks.push(
            <p key={key++} className="my-2.5 text-[15px] leading-7">
                {paraLines.map((pl, idx) => (
                    <Fragment key={idx}>
                        {idx > 0 && <br />}
                        {renderInline(pl)}
                    </Fragment>
                ))}
            </p>,
        );
    }

    return <div className={`text-zinc-700 dark:text-zinc-300 ${className}`}>{blocks}</div>;
}
