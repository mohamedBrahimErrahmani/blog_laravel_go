import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

import { CategoryBadge } from '@/components/CategoryBadge';
import { IconArrowLeft, IconArrowUp, IconCheckCircle, IconMessage } from '@/components/Icons';
import { MarkdownBody } from '@/components/MarkdownBody';
import { Pagination } from '@/components/Pagination';
import { UserAvatar } from '@/components/UserAvatar';
import { ForumLayout } from '@/layouts/ForumLayout';
import type { Paginator, Reply, Thread, User } from '@/types/forum';

interface Props {
    profile: User;
    threads: Paginator<Thread>;
    recentReplies: Reply[];
    stats: {
        threads: number;
        replies: number;
        votes_received: number;
        solutions: number;
    };
}

export default function Show({ profile, threads, recentReplies, stats }: Props) {
    const [tab, setTab] = useState<'threads' | 'replies'>('threads');

    return (
        <ForumLayout>
            <Head title={profile.name} />

            <div className="mx-auto max-w-4xl">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                    <IconArrowLeft className="size-4" />
                    <span>Back to discussions</span>
                </Link>

                <section className="mt-4 overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-xs dark:border-zinc-800/80 dark:bg-zinc-900/95">
                    <div className="h-24 bg-gradient-to-r from-indigo-600/90 via-violet-600/85 to-emerald-500/80" />

                    <div className="px-6 pb-7 sm:px-8">
                        <div className="flex flex-wrap items-start gap-4">
                            <UserAvatar
                                name={profile.name}
                                size="lg"
                                className="-mt-8 ring-4 ring-white dark:ring-zinc-900"
                            />
                            <div className="pt-3">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="font-serif text-3xl tracking-tight text-zinc-900 dark:text-zinc-50">
                                        {profile.name}
                                    </h1>
                                    {profile.is_admin && (
                                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                            Admin
                                        </span>
                                    )}
                                </div>
                                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                    Member since {profile.created_at.slice(0, 10)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                                <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                                    {stats.threads}
                                </div>
                                <div className="mt-0.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                                    Threads
                                </div>
                            </div>
                            <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                                <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                                    {stats.replies}
                                </div>
                                <div className="mt-0.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                                    Replies
                                </div>
                            </div>
                            <div className="rounded-2xl border border-indigo-200/60 bg-indigo-50/40 p-4 dark:border-indigo-900/50 dark:bg-indigo-950/30">
                                <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                                    {stats.votes_received}
                                </div>
                                <div className="mt-0.5 text-xs font-medium text-indigo-700/80 dark:text-indigo-300/80">
                                    Votes Received
                                </div>
                            </div>
                            <div className="rounded-2xl border border-emerald-200/60 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                    {stats.solutions}
                                </div>
                                <div className="mt-0.5 text-xs font-medium text-emerald-700/80 dark:text-emerald-300/80">
                                    Accepted Solutions
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="mt-6 inline-flex items-center gap-1 rounded-2xl border border-zinc-200/80 bg-white p-1 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900">
                    <button
                        type="button"
                        onClick={() => setTab('threads')}
                        className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                            tab === 'threads'
                                ? 'bg-zinc-900 text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900'
                                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                    >
                        Threads ({stats.threads})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('replies')}
                        className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                            tab === 'replies'
                                ? 'bg-zinc-900 text-white shadow-2xs dark:bg-zinc-100 dark:text-zinc-900'
                                : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                    >
                        Recent Replies ({recentReplies.length})
                    </button>
                </div>

                {tab === 'threads' ? (
                    <div className="mt-4">
                        {threads.data.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                                No threads published yet.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {threads.data.map((thread) => (
                                    <article
                                        key={thread.id}
                                        className="flex items-start justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-2xs transition hover:border-indigo-300/80 dark:border-zinc-800/80 dark:bg-zinc-900/90 dark:hover:border-indigo-500/40"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                {thread.category && <CategoryBadge category={thread.category} />}
                                                {thread.solution_reply_id && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                        <IconCheckCircle className="size-3" />
                                                        Solved
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="mt-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
                                                <Link
                                                    href={`/threads/${thread.id}`}
                                                    className="hover:text-indigo-600 dark:hover:text-indigo-400"
                                                >
                                                    {thread.title}
                                                </Link>
                                            </h3>
                                            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                                {thread.created_at.slice(0, 10)}
                                            </p>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-3 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                                            <span className="inline-flex items-center gap-1">
                                                <IconArrowUp className="size-3.5 text-indigo-500" />
                                                {thread.votes_count ?? 0}
                                            </span>
                                            <span className="inline-flex items-center gap-1">
                                                <IconMessage className="size-3.5" />
                                                {thread.replies_count ?? 0}
                                            </span>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                        <Pagination links={threads.links} />
                    </div>
                ) : (
                    <div className="mt-4 space-y-3">
                        {recentReplies.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                                No replies posted yet.
                            </div>
                        ) : (
                            recentReplies.map((reply) => (
                                <div
                                    key={reply.id}
                                    className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-2xs dark:border-zinc-800/80 dark:bg-zinc-900/90"
                                >
                                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                                        <span>
                                            On{' '}
                                            <Link
                                                href={`/threads/${reply.thread_id}`}
                                                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                            >
                                                {reply.thread?.title ?? `Thread #${reply.thread_id}`}
                                            </Link>
                                        </span>
                                        <span className="inline-flex items-center gap-2">
                                            <span className="inline-flex items-center gap-0.5 font-semibold">
                                                <IconArrowUp className="size-3 text-indigo-500" />
                                                {reply.votes_count ?? 0}
                                            </span>
                                            <span>&middot;</span>
                                            <span>{reply.created_at.slice(0, 10)}</span>
                                        </span>
                                    </div>
                                    <MarkdownBody content={reply.body} className="mt-2.5" />
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </ForumLayout>
    );
}
