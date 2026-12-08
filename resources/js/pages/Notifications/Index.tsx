import { Head, Link } from '@inertiajs/react';

import { IconArrowLeft, IconBell, IconCheckCircle, IconMessage } from '@/components/Icons';
import { Pagination } from '@/components/Pagination';
import { ForumLayout } from '@/layouts/ForumLayout';
import type { NotificationItem, Paginator } from '@/types/forum';

interface Props {
    notifications: Paginator<NotificationItem>;
}

export default function Index({ notifications }: Props) {
    const hasUnread = notifications.data.some((n) => n.read_at === null);

    return (
        <ForumLayout>
            <Head title="Notifications" />

            <div className="mx-auto max-w-3xl">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                        >
                            <IconArrowLeft className="size-4" />
                            <span>Back to discussions</span>
                        </Link>
                        <h1 className="mt-3 font-serif text-3xl tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
                            Notifications
                        </h1>
                    </div>

                    {hasUnread && (
                        <Link
                            href="/notifications/read-all"
                            method="post"
                            as="button"
                            className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 shadow-2xs transition hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                            Mark all as read
                        </Link>
                    )}
                </div>

                {notifications.data.length === 0 ? (
                    <div className="mt-6 rounded-3xl border border-dashed border-zinc-300 bg-white p-14 text-center dark:border-zinc-800 dark:bg-zinc-900/80">
                        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                            <IconBell className="size-5" />
                        </div>
                        <p className="mt-4 font-serif text-2xl text-zinc-800 dark:text-zinc-100">All caught up</p>
                        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                            Replies to your threads and accepted solutions will show up here.
                        </p>
                    </div>
                ) : (
                    <div className="mt-6 space-y-2.5">
                        {notifications.data.map((item) => {
                            const isUnread = item.read_at === null;
                            const isSolution = item.kind === 'solution_marked';

                            return (
                                <div
                                    key={item.id}
                                    className={`flex items-center justify-between gap-4 rounded-2xl border p-5 shadow-2xs transition ${
                                        isUnread
                                            ? 'border-indigo-200/90 bg-indigo-50/40 dark:border-indigo-500/30 dark:bg-indigo-950/25'
                                            : 'border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-900/90'
                                    }`}
                                >
                                    <div className="flex min-w-0 flex-1 items-start gap-3.5">
                                        <span
                                            className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl ${
                                                isSolution
                                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300'
                                                    : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300'
                                            }`}
                                        >
                                            {isSolution ? (
                                                <IconCheckCircle className="size-4" />
                                            ) : (
                                                <IconMessage className="size-4" />
                                            )}
                                        </span>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                {isUnread && (
                                                    <span className="size-2 shrink-0 rounded-full bg-indigo-600" />
                                                )}
                                                <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                                                    {isSolution ? 'Accepted Solution' : 'New Reply'}
                                                </span>
                                                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                                                    &middot;
                                                </span>
                                                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                                                    {item.created_at.slice(0, 10)}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                                {item.message}
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        href={`/notifications/${item.id}`}
                                        method="patch"
                                        as="button"
                                        className="shrink-0 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-600 shadow-2xs transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-indigo-400 dark:hover:bg-indigo-950/40"
                                    >
                                        View &rarr;
                                    </Link>
                                </div>
                            );
                        })}
                    </div>
                )}

                <Pagination links={notifications.links} />
            </div>
        </ForumLayout>
    );
}
