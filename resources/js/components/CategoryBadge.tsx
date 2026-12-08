import type { Category } from '@/types/forum';

const COLOR_STYLES: Record<string, { badge: string; dot: string }> = {
    indigo: {
        badge: 'bg-indigo-50/90 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-400/25',
        dot: 'bg-indigo-500',
    },
    sky: {
        badge: 'bg-sky-50/90 text-sky-700 ring-sky-600/20 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-400/25',
        dot: 'bg-sky-500',
    },
    emerald: {
        badge: 'bg-emerald-50/90 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-400/25',
        dot: 'bg-emerald-500',
    },
    amber: {
        badge: 'bg-amber-50/90 text-amber-800 ring-amber-600/20 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-400/25',
        dot: 'bg-amber-500',
    },
    rose: {
        badge: 'bg-rose-50/90 text-rose-700 ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-400/25',
        dot: 'bg-rose-500',
    },
};

export function categoryDotClass(color: string): string {
    return (COLOR_STYLES[color] ?? COLOR_STYLES.indigo).dot;
}

export function CategoryBadge({ category }: { category: Category }) {
    const palette = COLOR_STYLES[category.color] ?? COLOR_STYLES.indigo;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${palette.badge}`}
        >
            <span className={`size-1.5 rounded-full ${palette.dot}`} />
            {category.name}
        </span>
    );
}
