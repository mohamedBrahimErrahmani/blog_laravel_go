package listeners

import laravel "go.laravel.com"

var All = []laravel.Listener{
	laravel.ListenQueued(QueueNotifyThreadAuthorOfReply),
	laravel.ListenQueued(QueueNotifyReplyAuthorOfSolution),
}
