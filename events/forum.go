package events

type ReplyPosted struct {
	ThreadID int64
	ReplyID  int64
	AuthorID int64
}

type SolutionMarked struct {
	ThreadID int64
	ReplyID  int64
	ActorID  int64
}
