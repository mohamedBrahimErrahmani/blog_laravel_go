interface UserAvatarProps {
    name?: string | null;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    className?: string;
}

const GRADIENTS = [
    'from-indigo-500 to-violet-600',
    'from-emerald-500 to-teal-600',
    'from-sky-500 to-blue-600',
    'from-amber-500 to-orange-600',
    'from-rose-500 to-pink-600',
    'from-fuchsia-500 to-purple-600',
];

const SIZES = {
    xs: 'size-6 text-[10px]',
    sm: 'size-8 text-xs',
    md: 'size-10 text-sm',
    lg: 'size-16 text-xl',
};

function hashName(name: string): number {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    }
    return hash;
}

export function UserAvatar({ name, size = 'sm', className = '' }: UserAvatarProps) {
    const label = (name ?? 'Unknown').trim() || 'U';
    const initials = label
        .split(/\s+/)
        .map((part) => part[0] ?? '')
        .join('')
        .slice(0, 2)
        .toUpperCase();
    const gradient = GRADIENTS[hashName(label) % GRADIENTS.length];

    return (
        <span
            aria-hidden="true"
            className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white shadow-xs ring-2 ring-white dark:ring-zinc-900 ${gradient} ${SIZES[size]} ${className}`}
        >
            {initials}
        </span>
    );
}
