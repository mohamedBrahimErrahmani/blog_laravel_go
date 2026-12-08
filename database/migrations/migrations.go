package migrations

import "go.laravel.com/db"

var All = []db.Migration{
	{Name: "0001_01_01_000000_create_users_table", Run: createUsersTable},
	{Name: "0001_01_01_000001_create_cache_table", Run: createCacheTable},
	{Name: "0001_01_01_000002_create_jobs_table", Run: createJobsTable},
	{Name: "2026_12_06_000001_add_is_admin_to_users_table", Run: addIsAdminToUsersTable},
	{Name: "2026_12_06_000002_create_categories_table", Run: createCategoriesTable},
	{Name: "2026_12_06_000003_create_threads_table", Run: createThreadsTable},
	{Name: "2026_12_06_000004_create_replies_table", Run: createRepliesTable},
	{Name: "2026_12_06_000005_create_thread_votes_table", Run: createThreadVotesTable},
	{Name: "2026_12_08_000001_create_reply_votes_table", Run: createReplyVotesTable},
	{Name: "2026_12_08_000002_create_notifications_table", Run: createNotificationsTable},
}
