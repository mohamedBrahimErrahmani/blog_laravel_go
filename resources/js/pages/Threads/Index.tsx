import { Head, Link, router } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';

import { CategoryBadge, categoryDotClass } from '@/components/CategoryBadge';
import {
    IconArrowUp,
    IconCheckCircle,
    IconLock,
    IconMessage,
    IconPin,
    IconPlus,
    IconSearch,
    IconSparkles,
} from '@/components/Icons';
import { stripMarkdownPreview } from '@/components/MarkdownBody';
import { Pagination } from '@/components/Pagination';
import { UserAvatar } from '@/components/UserAvatar';
import { ForumLayout } from '@/layouts/ForumLayout';
import type { Category, Paginator, Thread } from '@/types/forum';

interface Props {
    threads: Paginator<Thread>;
    categories: Category[];
    filters: {
        category: string;
        q: string;
        sort: string;
    };
}

const SORT_OPTIONS = [
    { key: 'latest', label: 'Latest' },
    { key: 'newest', label: 'Newest' },
    { key: 'top', label: 'Top Voted' },
    { key: 'solved', label: 'Solved' },
    { key: 'unanswered', label: 'Unanswered' },
];

export default function Index({ threads, categories, filters }: Props) {
    const [search, setSearch] = useState(filters.q ?? '');

    const totalThreadsCount = categories.reduce((sum, cat) => sum + (cat.threads_count ?? 0), 0);
    const activeCategory = categories.find((c) => c.slug === filters.category);

    function visitWith(next: Partial<Props['filters']>) {
        const params: Record<string, string> = {};
        const category = next.category !== undefined ? next.category : filters.category;
        const q = next.q !== undefined ? next.q : filters.q;
        const sort = next.sort !== undefined ? next.sort : filters.sort;

        if (category) params.category = category;
        if (q) params.q = q;
        if (sort && sort !== 'latest') params.sort = sort;

        router.get('/', params, { preserveState: true, replace: true });
    }

    function handleSearch(e: FormEvent) {
        e.preventDefault();
        visitWith({ q: search.trim() });
    }

    function clearSearch() {
        setSearch('');
        visitWith({ q: '' });
    }

    return (
        <ForumLayout>
            <Head title="Discussions" />

            <section className="relative mb-8 overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800/80 dark:bg-zinc-900/90">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-emerald-500/10 blur-3xl"
                />
                <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-950/60 dark:text-indigo-300">
                            <IconSparkles className="size-3.5" />
                            <span>{activeCategory ? activeCategory.name : 'Community Discussions'}</span>
                        </div>

                        <h1 className="mt-3 font-serif text-3xl tracking-tight text-zinc-900 sm:text-5xl dark:text-zinc-50">
                            {activeCategory
                                ? `${activeCategory.name} discussions`
                                : 'Where Go & Laravel builders share ideas.'}
                        </h1>

                        <p className="mt-2.5 text-sm leading-6 text-zinc-600 sm:text-base dark:text-zinc-400">
                            {activeCategory?.description ||
                                'Ask architecture questions, share Markdown code snippets, upvote helpful replies, and mark accepted solutions.'}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center divide-x divide-zinc-200 rounded-2xl border border-zinc-200/90 bg-zinc-50/80 px-1 py-2 text-xs dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/70">
                            <div className="px-3.5">
                                <span className="block text-base font-bold text-zinc-900 dark:text-zinc-100">
                                    {totalThreadsCount}
                                </span>
                                <span className="text-zinc-500 dark:text-zinc-400">Threads</span>
                            </div>
                            <div className="px-3.5">
                                <span className="block text-base font-bold text-zinc-900 dark:text-zinc-100">
                                    {categories.length}
                                </span>
                                <span className="text-zinc-500 dark:text-zinc-400">Topics</span>
                            </div>
                        </div>

                        <Link
                            href="/threads/create"
                            className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/25 transition hover:from-indigo-500 hover:to-violet-500"
                        >
                            <IconPlus className="size-4" />
                            <span>Start Discussion</span>
                        </Link>
                    </div>
                </div>
            </section>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <aside className="space-y-4 lg:col-span-3">
                    <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900/90">
                        <h2 className="px-2.5 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                            Categories
                        </h2>
                        <nav className="mt-2.5 space-y-1">
                            <button
                                type="button"
                                onClick={() => visitWith({ category: '' })}
                                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                                    !filters.category
                                        ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/15 ring-inset dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-400/20'
                                        : 'text-zinc-700 hover:bg-zinc-100/80 dark:text-zinc-300 dark:hover:bg-zinc-800/70'
                                }`}
                            >
                                <span className="flex items-center gap-2.5">
                                    <span className="size-2 rounded-full bg-zinc-400 dark:bg-zinc-500" />
                                    <span>All Discussions</span>
                                </span>
                                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                                    {totalThreadsCount}
                                </span>
                            </button>

                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => visitWith({ category: cat.slug })}
                                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                                        filters.category === cat.slug
                                            ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/15 ring-inset dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-400/20'
                                            : 'text-zinc-700 hover:bg-zinc-100/80 dark:text-zinc-300 dark:hover:bg-zinc-800/70'
                                    }`}
                                >
                                    <span className="flex min-w-0 items-center gap-2.5">
                                        <span
                                            className={`size-2 shrink-0 rounded-full ${categoryDotClass(cat.color)}`}
                                        />
                                        <span className="truncate">{cat.name}</span>
                                    </span>
                                    <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                                        {cat.threads_count ?? 0}
                                    </span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </aside>

                <section className="lg:col-span-9">
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-zinc-200/80 bg-white p-1 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900">
                            {SORT_OPTIONS.map((opt) => (
                                <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() => visitWith({ sort: opt.key })}
                                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
                                        filters.sort === opt.key
                                            ? 'bg-zinc-900 text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900'
                                            : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                                    }`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={handleSearch} className="relative flex items-center gap-2">
                            <div className="relative flex-1 sm:w-64">
                                <IconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search discussions..."
                                    className="w-full rounded-xl border border-zinc-200/90 bg-white py-2 pr-8 pl-9 text-sm shadow-2xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                                />
                                {filters.q && (
                                    <button
                                        type="button"
                                        onClick={clearSearch}
                                        aria-label="Clear search"
                                        className="absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                                    >
                                        &times;
                                    </button>
                                )}
                            </div>
                            <button
                                type="submit"
                                className="rounded-xl border border-zinc-200/90 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 shadow-2xs transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                                Search
                            </button>
                        </form>
                    </div>

                    {threads.data.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-14 text-center dark:border-zinc-800 dark:bg-zinc-900/80">
                            <p className="font-serif text-2xl text-zinc-800 dark:text-zinc-100">
                                No discussions match your filters
                            </p>
                            <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
                                Try clearing your search or kick off a new conversation with the community.
                            </p>
                            <div className="mt-5 flex items-center justify-center gap-3">
                                {(filters.q || filters.category || filters.sort !== 'latest') && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            router.get('/');
                                        }}
                                        className="rounded-xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                    >
                                        Reset Filters
                                    </button>
                                )}
                                <Link
                                    href="/threads/create"
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-500"
                                >
                                    <IconPlus className="size-4" />
                                    Start a Thread
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {threads.data.map((thread) => (
                                <article
                                    key={thread.id}
                                    className="group rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-indigo-300/80 hover:shadow-md hover:shadow-zinc-900/5 dark:border-zinc-800/80 dark:bg-zinc-900/90 dark:hover:border-indigo-500/40 dark:hover:shadow-black/30"
                                >
                                    <div className="flex items-start gap-4">
                                        {thread.user ? (
                                            <Link href={`/users/${thread.user.id}`} className="mt-0.5 hidden sm:block">
                                                <UserAvatar name={thread.user.name} size="md" />
                                            </Link>
                                        ) : (
                                            <UserAvatar
                                                name="Unknown"
                                                size="md"
                                                className="mt-0.5 hidden sm:inline-flex"
                                            />
                                        )}

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {thread.category && <CategoryBadge category={thread.category} />}
                                                {thread.is_pinned && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-600/20 ring-inset dark:bg-amber-950/60 dark:text-amber-300">
                                                        <IconPin className="size-3" />
                                                        Pinned
                                                    </span>
                                                )}
                                                {thread.is_locked && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 ring-1 ring-zinc-500/20 ring-inset dark:bg-zinc-800 dark:text-zinc-400">
                                                        <IconLock className="size-3" />
                                                        Locked
                                                    </span>
                                                )}
                                                {thread.solution_reply_id && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20 ring-inset dark:bg-emerald-950/60 dark:text-emerald-300">
                                                        <IconCheckCircle className="size-3" />
                                                        Solved
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="mt-2.5 text-base font-semibold tracking-tight text-zinc-900 sm:text-lg dark:text-zinc-100">
                                                <Link
                                                    href={`/threads/${thread.id}`}
                                                    className="transition group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                                                >
                                                    {thread.title}
                                                </Link>
                                            </h3>

                                            <p className="mt-1 line-clamp-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                                                {stripMarkdownPreview(thread.body)}
                                            </p>

                                            <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                                                <span>
                                                    Posted by{' '}
                                                    {thread.user ? (
                                                        <Link
                                                            href={`/users/${thread.user.id}`}
                                                            className="font-semibold text-zinc-700 hover:text-indigo-600 dark:text-zinc-300 dark:hover:text-indigo-400"
                                                        >
                                                            {thread.user.name}
                                                        </Link>
                                                    ) : (
                                                        'Unknown'
                                                    )}
                                                </span>
                                                <span>&middot;</span>
                                                <span>{thread.created_at.slice(0, 10)}</span>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
                                            <div className="flex min-w-14 flex-col items-center rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-950/60">
                                                <IconArrowUp className="size-3.5 text-indigo-500" />
                                                <span className="mt-0.5 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                                    {thread.votes_count ?? 0}
                                                </span>
                                            </div>
                                            <div className="flex min-w-14 flex-col items-center rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-950/60">
                                                <IconMessage className="size-3.5 text-zinc-400" />
                                                <span className="mt-0.5 text-sm font-bold text-zinc-900 dark:text-zinc-100">
                                                    {thread.replies_count ?? 0}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    <Pagination links={threads.links} />
                </section>
            </div>
        </ForumLayout>
    );
}
