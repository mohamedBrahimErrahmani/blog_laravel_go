import { Form, Head, Link } from '@inertiajs/react';

import { IconArrowLeft } from '@/components/Icons';
import { MarkdownEditor } from '@/components/MarkdownEditor';
import { ForumLayout } from '@/layouts/ForumLayout';
import type { Category } from '@/types/forum';

interface Props {
    categories: Category[];
}

export default function Create({ categories }: Props) {
    return (
        <ForumLayout>
            <Head title="New Thread" />

            <div className="mx-auto max-w-3xl">
                <Link
                    href="/"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                    <IconArrowLeft className="size-4" />
                    <span>Back to discussions</span>
                </Link>

                <div className="mt-4 rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-8 dark:border-zinc-800/80 dark:bg-zinc-900/95">
                    <h1 className="font-serif text-3xl tracking-tight text-zinc-900 dark:text-zinc-50">
                        Start a new discussion
                    </h1>
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                        Choose a topic, write a clear title, and format code snippets with Markdown.
                    </p>

                    <Form action="/threads" method="post" className="mt-6 space-y-5">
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
                                        defaultValue={categories[0]?.id ?? ''}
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
                                        autoFocus
                                        placeholder="What would you like to discuss?"
                                        className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm shadow-xs focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
                                    />
                                    {errors.title && (
                                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.title}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="body"
                                        className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                    >
                                        Body
                                    </label>
                                    <MarkdownEditor
                                        id="body"
                                        name="body"
                                        rows={8}
                                        required
                                        placeholder="Provide context, code snippets (```go ... ```), or questions..."
                                        error={errors.body}
                                    />
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-2">
                                    <Link
                                        href="/"
                                        className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                    >
                                        Cancel
                                    </Link>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50"
                                    >
                                        {processing ? 'Publishing...' : 'Publish Thread'}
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
