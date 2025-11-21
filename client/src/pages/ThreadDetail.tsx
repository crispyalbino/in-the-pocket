import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { PageMeta } from "@/components/PageMeta";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowLeft, MessageCircle, Loader2, Send, Lock } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import type { ForumThread, ForumPost, User } from "@shared/schema";

interface ThreadDetailParams {
  slug?: string;
  id?: string;
}

export default function ThreadDetail(props: any) {
  const params = props.params || {};
  const threadId = parseInt(params.id || "0");
  const [replyContent, setReplyContent] = useState("");

  const { data: threadData, isLoading: threadLoading } = useQuery({
    queryKey: ['/api/forum/threads', threadId],
    queryFn: async () => {
      const res = await fetch(`/api/forum/threads/${threadId}`);
      if (!res.ok) throw new Error("Failed to load thread");
      return res.json() as Promise<{ thread: ForumThread; posts: ForumPost[] }>;
    },
  });

  const { data: authData } = useQuery<{ user: User | null }>({
    queryKey: ['/api/auth/me'],
  });

  const user = authData?.user;
  const thread = threadData?.thread;
  const posts = threadData?.posts || [];

  const createReplyMutation = useMutation({
    mutationFn: async () => {
      if (!replyContent.trim()) throw new Error("Reply cannot be empty");
      return apiRequest("POST", "/api/forum/posts", {
        threadId,
        content: replyContent,
      });
    },
    onSuccess: () => {
      setReplyContent("");
      queryClient.invalidateQueries({ queryKey: ['/api/forum/threads', threadId] });
    },
  });

  if (threadLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-32 pb-12">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-2xl font-bold mb-2">Thread Not Found</h1>
            <p className="text-muted-foreground mb-6">This thread doesn't exist or has been deleted.</p>
            <Link href="/board">
              <Button data-testid="button-back-to-board">Back to Board</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title={`${thread.title} - Message Board | In The Pocket`}
        description={thread.content.substring(0, 150)}
      />
      <Header />

      <div className="pt-16 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            {/* Back Button */}
            <Link href={`/board/${params.slug || "general"}`}>
              <Button
                variant="ghost"
                size="sm"
                className="mb-6 -ml-2"
                data-testid="button-back"
              >
                <ArrowLeft className="h-4 w-4 mr-1" />
                Back to Category
              </Button>
            </Link>

            {/* Thread Header */}
            <div className="mb-8 pb-6 border-b border-border">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  {thread.isPinned && (
                    <Badge variant="default" className="mb-2" data-testid="badge-pinned">
                      Pinned
                    </Badge>
                  )}
                  {thread.isLocked && (
                    <Badge variant="secondary" className="mb-2 ml-2" data-testid="badge-locked">
                      Locked
                    </Badge>
                  )}
                  <h1 className="font-display text-4xl tracking-tight break-words" data-testid="text-thread-title">
                    {thread.title}
                  </h1>
                </div>
              </div>
              <p className="text-sm text-muted-foreground" data-testid="text-thread-date">
                Posted {new Date(thread.createdAt).toLocaleDateString()}
              </p>
            </div>

            {/* Original Post */}
            <Card className="p-6 mb-8" data-testid="card-original-post">
              <p className="whitespace-pre-wrap text-foreground leading-relaxed" data-testid="text-thread-content">
                {thread.content}
              </p>
            </Card>

            {/* Replies Section */}
            <div className="mb-8">
              <h2 className="font-semibold text-lg mb-4 flex items-center gap-2" data-testid="text-replies-heading">
                <MessageCircle className="h-5 w-5" />
                Replies ({posts.length})
              </h2>

              {posts.length === 0 ? (
                <Card className="p-8 text-center text-muted-foreground">
                  No replies yet. Be the first to respond!
                </Card>
              ) : (
                <div className="space-y-4">
                  {posts.map((post) => (
                    <Card key={post.id} className="p-6" data-testid={`card-post-${post.id}`}>
                      <p className="text-xs text-muted-foreground mb-3" data-testid={`text-post-date-${post.id}`}>
                        {new Date(post.createdAt).toLocaleDateString()}
                      </p>
                      <p className="whitespace-pre-wrap text-foreground" data-testid={`text-post-content-${post.id}`}>
                        {post.content}
                      </p>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Reply Form */}
            {thread.isLocked ? (
              <Card className="p-6 text-center border-border/50">
                <Lock className="h-5 w-5 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">This thread is locked and no longer accepts replies.</p>
              </Card>
            ) : !user ? (
              <Card className="p-6 text-center border-primary/20 bg-primary/5">
                <p className="text-sm text-muted-foreground mb-4">
                  <strong className="text-primary">Sign in to reply</strong> - Use Discord to post your response.
                </p>
                <a href="/api/auth/discord/login">
                  <Button size="sm" data-testid="button-login-to-reply">
                    Sign In with Discord
                  </Button>
                </a>
              </Card>
            ) : (
              <Card className="p-6" data-testid="card-reply-form">
                <h3 className="font-semibold mb-4">Write a Reply</h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    createReplyMutation.mutate();
                  }}
                  className="space-y-4"
                >
                  <Textarea
                    placeholder="Share your thoughts..."
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    className="min-h-28"
                    data-testid="textarea-reply"
                  />
                  <Button
                    type="submit"
                    disabled={createReplyMutation.isPending || !replyContent.trim()}
                    data-testid="button-submit-reply"
                    className="flex items-center gap-2"
                  >
                    {createReplyMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Posting...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Post Reply
                      </>
                    )}
                  </Button>
                </form>
              </Card>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
