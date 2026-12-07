import { Form, Head, Link } from '@inertiajs/react';

import { ForumLayout } from '@/layouts/ForumLayout';
import type { Category, Thread } from '@/types/forum';

interface Props {
    thread: Thread;
    categories: Category[];
}

export default function Edit({ thread, categories }: Props) {
    return (
        <ForumLayout>
            <Head title={`Edit: ${thread.title}`} />

            <div className="mx-auto max-w-2xl">
                <Link
                    href={`/threads/${thread.id}`}
                    className="text-sm font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                    &larr; Back to thread
                </Link>

                <div className="mt-4 rounded-2xl border border-zinc-200 bg-white p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
                    <h1 className="text-xl font-semibold tracking-tight">Edit thread</h1>

                    <Form action={`/threads/${thread.id}`} method="patch" className="mt-6 space-y-5">
                        {({ errors, processing }) => (
                            <>
                                <div>
                                    <label
                                        htmlFor="category_id"
                                        className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                    >
                                        Category
                                    </label>
                                    <select
                                        id="category_id"
                                        name="category_id"
                                        required
                                        defaultValue={thread.category_id}
                                        className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm shadow-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                    >
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.category_id && (
                                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                                            {errors.category_id}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="title"
                                        className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                    >
                                        Title
                                    </label>
                                    <input
                                        id="title"
                                        name="title"
                                        type="text"
                                        required
                                        defaultValue={thread.title}
                                        className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm shadow-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                    />
                                    {errors.title && (
                                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.title}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="body"
                                        className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                    >
                                        Body
                                    </label>
                                    <textarea
                                        id="body"
                                        name="body"
                                        rows={8}
                                        required
                                        defaultValue={thread.body}
                                        className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm shadow-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                    />
                                    {errors.body && (
                                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.body}</p>
                                    )}
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-2">
                                    <Link
                                        href={`/threads/${thread.id}`}
                                        className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                    >
                                        Cancel
                                    </Link>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500 disabled:opacity-50"
                                    >
                                        {processing ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </>
                        )}
                    </Form>
                </div>
            </div>
        </ForumLayout>
    );
}
