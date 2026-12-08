import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState, type ReactNode } from 'react';

import { IconBell, IconCheckCircle, IconMoon, IconPlus, IconSun } from '@/components/Icons';
import { UserAvatar } from '@/components/UserAvatar';
import type { SharedProps } from '@/types/forum';

export function ForumLayout({ children }: { children: ReactNode }) {
    const page = usePage<SharedProps>();
    const { auth, name, unreadNotificationsCount = 0 } = page.props;
    const toast = page.flash?.toast;
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        setIsDark(document.documentElement.classList.contains('dark'));
    }, []);

    function toggleTheme() {
        const nextDark = !isDark;
        setIsDark(nextDark);
        document.documentElement.classList.toggle('dark', nextDark);
        try {
            localStorage.setItem('theme', nextDark ? 'dark' : 'light');
        } catch {
            // Ignore storage restrictions
        }
    }

    return (
        <div className="forum-ambient-bg flex min-h-screen flex-col bg-zinc-50 text-zinc-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
            <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80">
                <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                    <div className="flex items-center gap-7">
                        <Link href="/" className="group flex items-center gap-2.5">
                            <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white shadow-sm shadow-indigo-600/25 transition group-hover:scale-105">
                                F
                            </span>
                            <span className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                                {name || 'Forum'}
                            </span>
                        </Link>

                        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
                            <Link
                                href="/"
                                className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100"
                            >
                                Discussions
                            </Link>
                            <Link
                                href="/?sort=top"
                                className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100"
                            >
                                Top Voted
                            </Link>
                            <Link
                                href="/?sort=solved"
                                className="rounded-lg px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100"
                            >
                                Solved
                            </Link>
                        </nav>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-2.5">
                        <button
                            type="button"
                            onClick={toggleTheme}
                            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                            className="inline-flex size-9 items-center justify-center rounded-xl border border-zinc-200/90 bg-white text-zinc-600 shadow-2xs transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        >
                            {isDark ? <IconSun className="size-4" /> : <IconMoon className="size-4" />}
                        </button>

                        {auth.user ? (
                            <>
                                <Link
                                    href="/notifications"
                                    aria-label="Notifications"
                                    title="Notifications"
                                    className="relative inline-flex size-9 items-center justify-center rounded-xl border border-zinc-200/90 bg-white text-zinc-600 shadow-2xs transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                                >
                                    <IconBell className="size-4" />
                                    {unreadNotificationsCount > 0 && (
                                        <span className="absolute -top-1 -right-1 inline-flex min-w-4.5 items-center justify-center rounded-full bg-indigo-600 px-1 py-0.5 text-[10px] leading-none font-bold text-white ring-2 ring-white dark:ring-zinc-950">
                                            {unreadNotificationsCount > 99 ? '99+' : unreadNotificationsCount}
                                        </span>
                                    )}
                                </Link>

                                <Link
                                    href="/threads/create"
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm shadow-indigo-600/20 transition hover:from-indigo-500 hover:to-violet-500"
                                >
                                    <IconPlus className="size-4" />
                                    <span className="hidden sm:inline">New Thread</span>
                                </Link>

                                <Link
                                    href={`/users/${auth.user.id}`}
                                    className="hidden items-center gap-2 rounded-xl border border-zinc-200/80 bg-white py-1 pr-3 pl-1.5 text-sm font-medium text-zinc-700 shadow-2xs transition hover:border-zinc-300 hover:bg-zinc-50 sm:inline-flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
                                >
                                    <UserAvatar name={auth.user.name} size="xs" />
                                    <span className="max-w-28 truncate">{auth.user.name}</span>
                                    {auth.user.is_admin && (
                                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-amber-800 uppercase dark:bg-amber-950 dark:text-amber-300">
                                            Admin
                                        </span>
                                    )}
                                </Link>

                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="rounded-xl border border-zinc-200/90 px-3 py-2 text-xs font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                                >
                                    Log out
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="rounded-xl px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href="/register"
                                    className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                                >
                                    Sign up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
                {typeof toast === 'string' && toast.length > 0 && (
                    <div
                        role="status"
                        className="mb-6 flex items-center gap-2.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/90 px-4 py-3 text-sm font-medium text-emerald-800 shadow-2xs dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"
                    >
                        <IconCheckCircle className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{toast}</span>
                    </div>
                )}

                {children}
            </main>

            <footer className="mt-16 border-t border-zinc-200/70 bg-white/50 py-6 dark:border-zinc-800/70 dark:bg-zinc-950/50">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-zinc-500 sm:px-6 dark:text-zinc-500">
                    <p className="font-medium text-zinc-600 dark:text-zinc-400">
                        {name || 'Forum'} &middot; Powered by Laravel for Go &amp; Inertia v3
                    </p>
                    <div className="flex items-center gap-4">
                        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-200">
                            Discussions
                        </Link>
                        <Link href="/?sort=solved" className="hover:text-zinc-900 dark:hover:text-zinc-200">
                            Solved
                        </Link>
                        <Link href="/?sort=unanswered" className="hover:text-zinc-900 dark:hover:text-zinc-200">
                            Unanswered
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
