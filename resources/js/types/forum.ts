export interface User {
    id: number;
    name: string;
    email: string;
    is_admin: boolean;
    created_at: string;
    threads_count?: number;
    replies_count?: number;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    color: string;
    threads_count?: number;
}

export interface Thread {
    id: number;
    user_id: number;
    category_id: number;
    title: string;
    body: string;
    is_pinned: boolean;
    is_locked: boolean;
    solution_reply_id: number | null;
    last_replied_at: string;
    created_at: string;
    updated_at: string;
    user?: User;
    category?: Category;
    replies_count?: number;
    votes_count?: number;
}

export interface Reply {
    id: number;
    thread_id: number;
    user_id: number;
    body: string;
    created_at: string;
    updated_at: string;
    user?: User;
    thread?: Thread;
    votes_count?: number;
}

export interface NotificationItem {
    id: number;
    user_id: number;
    actor_id: number;
    thread_id: number;
    reply_id: number | null;
    kind: 'reply_posted' | 'solution_marked';
    message: string;
    read_at: string | null;
    created_at: string;
    actor?: User;
    thread?: Thread;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    page?: number;
    active: boolean;
}

export interface Paginator<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
    per_page: number;
}

export interface SharedProps {
    name: string;
    status?: string | null;
    unreadNotificationsCount?: number;
    auth: {
        user: User | null;
    };
    [key: string]: unknown;
}
