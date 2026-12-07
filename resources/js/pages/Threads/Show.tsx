import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { CategoryBadge } from '@/components/CategoryBadge';
import { Pagination } from '@/components/Pagination';
import { ForumLayout } from '@/layouts/ForumLayout';
import type { Paginator, Reply, SharedProps, Thread } from '@/types/forum';

interface Props {
    thread: Thread;
    replies: Paginator<Reply>;
    hasVoted: boolean;
    can: {
        update: boolean;
        delete: boolean;
        lock: boolean;
        pin: boolean;
        markSolution: boolean;
    };
}

export default function Show({ thread, replies, hasVoted, can }: Props) {
    const { auth } = usePage<SharedProps>().props;
    const [editingReplyId, setEditingReplyId] = useState<number | null>(null);

    function toggleVote() {
        if (!auth.user) {
            router.visit('/login');
            return;
        }
        if (hasVoted) {
            router.delete(`/threads/${thread.id}/vote`, { preserveScroll: true });
        } else {
            router.post(`/threads/${thread.id}/vote`, {}, { preserveScroll: true });
        }
    }

    function deleteThread() {
        if (window.confirm('Delete this thread and all of its replies?')) {
            router.delete(`/threads/${thread.id}`);
        }
    }

    function deleteReply(replyId: number) {
        if (window.confirm('Delete this reply?')) {
            router.delete(`/replies/${replyId}`, { preserveScroll: true });
        }
    }

    return (
        <ForumLayout>
            <Head title={thread.title} />

            <div className="mx-auto max-w-4xl">
                <Link
                    href="/"
                    className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                    &larr; Back to discussions
                </Link>

                <article className="mt-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-2">
                            {thread.category && <CategoryBadge category={thread.category} />}
                            {thread.is_pinned && (
                                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-amber-600/20 ring-inset dark:bg-amber-950/60 dark:text-amber-300">
                                    Pinned
                                </span>
                            )}
                            {thread.is_locked && (
                                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 ring-1 ring-zinc-500/20 ring-inset dark:bg-zinc-800 dark:text-zinc-400">
                                    Locked
                                </span>
                            )}
                            {thread.solution_reply_id && (
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20 ring-inset dark:bg-emerald-950/60 dark:text-emerald-300">
                                    Solved
                                </span>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={toggleVote}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                                hasVoted
                                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-300'
                                    : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
                            }`}
                        >
                            <span>▲</span>
                            <span>{thread.votes_count ?? 0}</span>
                        </button>
                    </div>

                    <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                        {thread.title}
                    </h1>

                    <div className="mt-2 flex flex-wrap items-center gap-x-3 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-medium text-zinc-700 dark:text-zinc-300">
                            {thread.user?.name ?? 'Unknown'}
                        </span>
                        <span>&middot;</span>
                        <span>{new Date(thread.created_at).toLocaleString()}</span>
                    </div>

                    <div className="mt-6 whitespace-pre-wrap text-sm leading-7 text-zinc-700 dark:text-zinc-300">
                        {thread.body}
                    </div>

                    {(can.update || can.delete || can.lock || can.pin) && (
                        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                            {can.update && (
                                <Link
                                    href={`/threads/${thread.id}/edit`}
                                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    Edit
                                </Link>
                            )}

                            {can.lock && (
                                <Link
                                    href={`/threads/${thread.id}/lock`}
                                    method={thread.is_locked ? 'delete' : 'post'}
                                    as="button"
                                    preserveScroll
                                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    {thread.is_locked ? 'Unlock' : 'Lock'}
                                </Link>
                            )}

                            {can.pin && (
                                <Link
                                    href={`/threads/${thread.id}/pin`}
                                    method={thread.is_pinned ? 'delete' : 'post'}
                                    as="button"
                                    preserveScroll
                                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    {thread.is_pinned ? 'Unpin' : 'Pin'}
                                </Link>
                            )}

                            {can.delete && (
                                <button
                                    type="button"
                                    onClick={deleteThread}
                                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                >
                                    Delete
                                </button>
                            )}
                        </div>
                    )}
                </article>

                <section className="mt-8">
                    <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                        Replies ({thread.replies_count ?? replies.total})
                    </h2>

                    <div className="mt-4 space-y-4">
                        {replies.data.length === 0 ? (
                            <p className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                                No replies yet. Be the first to share your thoughts.
                            </p>
                        ) : (
                            replies.data.map((reply) => {
                                const isSolution = thread.solution_reply_id === reply.id;
                                const canManageReply =
                                    auth.user !== null && (auth.user.is_admin || auth.user.id === reply.user_id);

                                return (
                                    <div
                                        key={reply.id}
                                        className={`rounded-2xl border p-6 shadow-xs ${
                                            isSolution
                                                ? 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-800 dark:bg-emerald-950/20'
                                                : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
                                        }`}
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                                                    {reply.user?.name ?? 'Unknown'}
                                                </span>
                                                <span>&middot;</span>
                                                <span>{new Date(reply.created_at).toLocaleString()}</span>
                                                {isSolution && (
                                                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                                                        Accepted Solution
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {can.markSolution &&
                                                    (isSolution ? (
                                                        <Link
                                                            href={`/threads/${thread.id}/solution`}
                                                            method="delete"
                                                            as="button"
                                                            preserveScroll
                                                            className="rounded-md border border-emerald-300 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100/60 dark:border-emerald-800 dark:text-emerald-300"
                                                        >
                                                            Unmark Solution
                                                        </Link>
                                                    ) : (
                                                        <Link
                                                            href={`/threads/${thread.id}/solution`}
                                                            method="post"
                                                            data={{ reply_id: reply.id }}
                                                            as="button"
                                                            preserveScroll
                                                            className="rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                                        >
                                                            Mark as Solution
                                                        </Link>
                                                    ))}

                                                {canManageReply && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setEditingReplyId(
                                                                    editingReplyId === reply.id ? null : reply.id,
                                                                )
                                                            }
                                                            className="rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                                        >
                                                            {editingReplyId === reply.id ? 'Cancel' : 'Edit'}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => deleteReply(reply.id)}
                                                            className="rounded-md border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                                        >
                                                            Delete
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {editingReplyId === reply.id ? (
                                            <Form
                                                action={`/replies/${reply.id}`}
                                                method="patch"
                                                onSuccess={() => setEditingReplyId(null)}
                                                className="mt-4 space-y-3"
                                            >
                                                {({ errors, processing }) => (
                                                    <>
                                                        <textarea
                                                            name="body"
                                                            rows={4}
                                                            required
                                                            defaultValue={reply.body}
                                                            className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                                        />
                                                        {errors.body && (
                                                            <p className="text-xs text-rose-600 dark:text-rose-400">
                                                                {errors.body}
                                                            </p>
                                                        )}
                                                        <div className="flex justify-end">
                                                            <button
                                                                type="submit"
                                                                disabled={processing}
                                                                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
                                                            >
                                                                {processing ? 'Saving...' : 'Save Reply'}
                                                            </button>
                                                        </div>
                                                    </>
                                                )}
                                            </Form>
                                        ) : (
                                            <div className="mt-3 whitespace-pre-wrap text-sm leading-6 text-zinc-700 dark:text-zinc-300">
                                                {reply.body}
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <Pagination links={replies.links} />
                </section>

                <section className="mt-8">
                    {thread.is_locked ? (
                        <div className="rounded-2xl border border-zinc-200 bg-zinc-100 p-6 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                            This thread is locked. New replies are disabled.
                        </div>
                    ) : auth.user ? (
                        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Post a reply</h3>
                            <Form
                                action={`/threads/${thread.id}/replies`}
                                method="post"
                                resetOnSuccess
                                className="mt-3 space-y-3"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <textarea
                                            name="body"
                                            rows={4}
                                            required
                                            placeholder="Write your reply..."
                                            className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm shadow-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                        />
                                        {errors.body && (
                                            <p className="text-xs text-rose-600 dark:text-rose-400">{errors.body}</p>
                                        )}
                                        <div className="flex justify-end">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500 disabled:opacity-50"
                                            >
                                                {processing ? 'Posting...' : 'Post Reply'}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-zinc-200 bg-white p-6 text-center text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                            <Link
                                href="/login"
                                className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                                Log in
                            </Link>{' '}
                            or{' '}
                            <Link
                                href="/register"
                                className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                                sign up
                            </Link>{' '}
                            to post a reply.
                        </div>
                    )}
                </section>
            </div>
        </ForumLayout>
    );
}
