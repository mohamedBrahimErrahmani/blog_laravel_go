import { Form, Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { CategoryBadge } from '@/components/CategoryBadge';
import {
    IconArrowLeft,
    IconArrowUp,
    IconCheckCircle,
    IconLock,
    IconMessage,
    IconPin,
    IconQuote,
} from '@/components/Icons';
import { MarkdownBody } from '@/components/MarkdownBody';
import { MarkdownEditor } from '@/components/MarkdownEditor';
import { Pagination } from '@/components/Pagination';
import { UserAvatar } from '@/components/UserAvatar';
import { ForumLayout } from '@/layouts/ForumLayout';
import type { Paginator, Reply, SharedProps, Thread } from '@/types/forum';

interface Props {
    thread: Thread;
    replies: Paginator<Reply>;
    hasVoted: boolean;
    votedReplyIDs?: number[];
    can: {
        update: boolean;
        delete: boolean;
        lock: boolean;
        pin: boolean;
        markSolution: boolean;
    };
}

export default function Show({ thread, replies, hasVoted, votedReplyIDs = [], can }: Props) {
    const { auth } = usePage<SharedProps>().props;
    const [editingReplyId, setEditingReplyId] = useState<number | null>(null);
    const [confirmDeleteThread, setConfirmDeleteThread] = useState(false);
    const [confirmDeleteReplyId, setConfirmDeleteReplyId] = useState<number | null>(null);
    const [replyDraft, setReplyDraft] = useState('');

    const votedReplies = new Set(votedReplyIDs);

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

    function toggleReplyVote(replyId: number) {
        if (!auth.user) {
            router.visit('/login');
            return;
        }
        if (votedReplies.has(replyId)) {
            router.delete(`/replies/${replyId}/vote`, { preserveScroll: true });
        } else {
            router.post(`/replies/${replyId}/vote`, {}, { preserveScroll: true });
        }
    }

    function quoteReply(reply: Reply) {
        const author = reply.user?.name ?? 'User';
        const snippet = reply.body
            .split('\n')
            .slice(0, 4)
            .map((line) => `> ${line}`)
            .join('\n');
        const next = `${replyDraft ? `${replyDraft}\n\n` : ''}> **${author}** wrote:\n${snippet}\n\n`;
        setReplyDraft(next);
        document.getElementById('reply-composer')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return (
        <ForumLayout>
            <Head title={thread.title} />

            <div className="mx-auto max-w-4xl">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                    <IconArrowLeft className="size-4" />
                    <span>Back to discussions</span>
                </Link>

                <article className="mt-4 rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-9 dark:border-zinc-800/80 dark:bg-zinc-900/95">
                    <div className="flex items-start justify-between gap-4">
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
                                    <a
                                        href={`#reply-${thread.solution_reply_id}`}
                                        className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-600/20 ring-inset transition hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-950"
                                    >
                                        <IconCheckCircle className="size-3" />
                                        Solved &darr;
                                    </a>
                                )}
                            </div>

                            <h1 className="mt-4 font-serif text-3xl leading-tight tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
                                {thread.title}
                            </h1>

                            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                                {thread.user ? (
                                    <Link
                                        href={`/users/${thread.user.id}`}
                                        className="inline-flex items-center gap-2 font-semibold text-zinc-800 transition hover:text-indigo-600 dark:text-zinc-200 dark:hover:text-indigo-400"
                                    >
                                        <UserAvatar name={thread.user.name} size="xs" />
                                        <span>{thread.user.name}</span>
                                    </Link>
                                ) : (
                                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">Unknown</span>
                                )}
                                <span>&middot;</span>
                                <span>Posted {thread.created_at.slice(0, 10)}</span>
                                <span>&middot;</span>
                                <span className="inline-flex items-center gap-1">
                                    <IconMessage className="size-3.5" />
                                    {thread.replies_count ?? replies.total} replies
                                </span>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={toggleVote}
                            aria-label={hasVoted ? 'Remove thread upvote' : 'Upvote thread'}
                            className={`flex min-w-14 shrink-0 flex-col items-center rounded-2xl border px-3 py-2.5 text-sm font-bold transition ${
                                hasVoted
                                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-xs shadow-indigo-500/15 dark:border-indigo-400 dark:bg-indigo-950/70 dark:text-indigo-300'
                                    : 'border-zinc-200 bg-zinc-50/70 text-zinc-700 hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-300 dark:hover:border-indigo-500/40'
                            }`}
                        >
                            <IconArrowUp className="size-4" />
                            <span className="mt-0.5">{thread.votes_count ?? 0}</span>
                        </button>
                    </div>

                    <div className="mt-6 border-t border-zinc-100 pt-6 dark:border-zinc-800/80">
                        <MarkdownBody content={thread.body} />
                    </div>

                    {(can.update || can.delete || can.lock || can.pin) && (
                        <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-zinc-100 pt-5 dark:border-zinc-800/80">
                            {can.update && (
                                <Link
                                    href={`/threads/${thread.id}/edit`}
                                    className="rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    Edit Thread
                                </Link>
                            )}

                            {can.lock && (
                                <Link
                                    href={`/threads/${thread.id}/lock`}
                                    method={thread.is_locked ? 'delete' : 'post'}
                                    as="button"
                                    preserveScroll
                                    className="rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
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
                                    className="rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    {thread.is_pinned ? 'Unpin' : 'Pin'}
                                </Link>
                            )}

                            {can.delete &&
                                (confirmDeleteThread ? (
                                    <div className="flex items-center gap-2">
                                        <Link
                                            href={`/threads/${thread.id}`}
                                            method="delete"
                                            as="button"
                                            className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-rose-500"
                                        >
                                            Confirm Delete
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmDeleteThread(false)}
                                            className="rounded-xl border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setConfirmDeleteThread(true)}
                                        className="rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                    >
                                        Delete
                                    </button>
                                ))}
                        </div>
                    )}
                </article>

                <section className="mt-10">
                    <div className="flex items-center justify-between">
                        <h2 className="font-serif text-2xl text-zinc-900 dark:text-zinc-100">
                            Replies ({thread.replies_count ?? replies.total})
                        </h2>
                    </div>

                    <div className="mt-4 space-y-4">
                        {replies.data.length === 0 ? (
                            <p className="rounded-2xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                                No replies yet. Be the first to share your thoughts.
                            </p>
                        ) : (
                            replies.data.map((reply) => {
                                const isSolution = thread.solution_reply_id === reply.id;
                                const isOp = reply.user_id === thread.user_id;
                                const isVoted = votedReplies.has(reply.id);
                                const canManageReply =
                                    auth.user !== null && (auth.user.is_admin || auth.user.id === reply.user_id);

                                return (
                                    <div
                                        id={`reply-${reply.id}`}
                                        key={reply.id}
                                        className={`scroll-mt-24 rounded-2xl border p-6 shadow-2xs transition ${
                                            isSolution
                                                ? 'border-emerald-300 bg-emerald-50/40 ring-1 ring-emerald-500/15 dark:border-emerald-700/80 dark:bg-emerald-950/20'
                                                : 'border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-900/90'
                                        }`}
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                            <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                                                {reply.user ? (
                                                    <Link
                                                        href={`/users/${reply.user.id}`}
                                                        className="inline-flex items-center gap-2 font-semibold text-zinc-800 transition hover:text-indigo-600 dark:text-zinc-200 dark:hover:text-indigo-400"
                                                    >
                                                        <UserAvatar name={reply.user.name} size="xs" />
                                                        <span>{reply.user.name}</span>
                                                    </Link>
                                                ) : (
                                                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                                                        Unknown
                                                    </span>
                                                )}
                                                {isOp && (
                                                    <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-indigo-700 uppercase ring-1 ring-indigo-600/15 ring-inset dark:bg-indigo-950/60 dark:text-indigo-300">
                                                        Author
                                                    </span>
                                                )}
                                                <span>&middot;</span>
                                                <span>{reply.created_at.slice(0, 10)}</span>
                                                {isSolution && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
                                                        <IconCheckCircle className="size-3.5" />
                                                        Accepted Solution
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleReplyVote(reply.id)}
                                                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                                                        isVoted
                                                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300'
                                                            : 'border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800'
                                                    }`}
                                                >
                                                    <IconArrowUp className="size-3.5" />
                                                    <span>{reply.votes_count ?? 0}</span>
                                                </button>

                                                {auth.user && !thread.is_locked && (
                                                    <button
                                                        type="button"
                                                        onClick={() => quoteReply(reply)}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                                    >
                                                        <IconQuote className="size-3" />
                                                        <span>Quote</span>
                                                    </button>
                                                )}

                                                {can.markSolution &&
                                                    (isSolution ? (
                                                        <Link
                                                            href={`/threads/${thread.id}/solution`}
                                                            method="delete"
                                                            as="button"
                                                            preserveScroll
                                                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 px-2.5 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100/60 dark:border-emerald-800 dark:text-emerald-300"
                                                        >
                                                            <IconCheckCircle className="size-3.5" />
                                                            <span>Unmark</span>
                                                        </Link>
                                                    ) : (
                                                        <Link
                                                            href={`/threads/${thread.id}/solution`}
                                                            method="post"
                                                            data={{ reply_id: reply.id }}
                                                            as="button"
                                                            preserveScroll
                                                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
                                                        >
                                                            <IconCheckCircle className="size-3.5" />
                                                            <span>Solution</span>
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
                                                            className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                                        >
                                                            {editingReplyId === reply.id ? 'Cancel' : 'Edit'}
                                                        </button>

                                                        {confirmDeleteReplyId === reply.id ? (
                                                            <div className="flex items-center gap-1.5">
                                                                <Link
                                                                    href={`/replies/${reply.id}`}
                                                                    method="delete"
                                                                    as="button"
                                                                    preserveScroll
                                                                    onSuccess={() => setConfirmDeleteReplyId(null)}
                                                                    className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-500"
                                                                >
                                                                    Confirm
                                                                </Link>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setConfirmDeleteReplyId(null)}
                                                                    className="rounded-lg border border-zinc-200 px-2 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={() => setConfirmDeleteReplyId(reply.id)}
                                                                className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                                            >
                                                                Delete
                                                            </button>
                                                        )}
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
                                                        <MarkdownEditor
                                                            name="body"
                                                            rows={4}
                                                            required
                                                            defaultValue={reply.body}
                                                            error={errors.body}
                                                        />
                                                        <div className="flex justify-end">
                                                            <button
                                                                type="submit"
                                                                disabled={processing}
                                                                className="rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-500 disabled:opacity-50"
                                                            >
                                                                {processing ? 'Saving...' : 'Save Reply'}
                                                            </button>
                                                        </div>
                                                    </>
                                                )}
                                            </Form>
                                        ) : (
                                            <MarkdownBody content={reply.body} className="mt-4" />
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <Pagination links={replies.links} />
                </section>

                <section id="reply-composer" className="mt-8">
                    {thread.is_locked ? (
                        <div className="flex items-center justify-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-100/80 p-6 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                            <IconLock className="size-4" />
                            <span>This thread is locked. New replies are disabled.</span>
                        </div>
                    ) : auth.user ? (
                        <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs dark:border-zinc-800/80 dark:bg-zinc-900/90">
                            <div className="flex items-center gap-2.5">
                                <UserAvatar name={auth.user.name} size="sm" />
                                <div>
                                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                                        Add your reply
                                    </h3>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        Share helpful context, code blocks, or follow-up questions.
                                    </p>
                                </div>
                            </div>

                            <Form
                                action={`/threads/${thread.id}/replies`}
                                method="post"
                                onSuccess={() => setReplyDraft('')}
                                className="mt-4 space-y-3"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <MarkdownEditor
                                            name="body"
                                            rows={4}
                                            required
                                            value={replyDraft}
                                            onChange={setReplyDraft}
                                            placeholder="Write your reply using Markdown..."
                                            error={errors.body}
                                        />
                                        <div className="flex justify-end">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50"
                                            >
                                                {processing ? 'Posting...' : 'Post Reply'}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 text-center text-sm text-zinc-600 shadow-2xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                            <Link
                                href="/login"
                                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                                Log in
                            </Link>{' '}
                            or{' '}
                            <Link
                                href="/register"
                                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                                sign up
                            </Link>{' '}
                            to join the conversation.
                        </div>
                    )}
                </section>
            </div>
        </ForumLayout>
    );
}
