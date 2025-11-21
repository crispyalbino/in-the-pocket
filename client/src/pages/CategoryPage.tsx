import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageMeta } from "@/components/PageMeta";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { MessageCircle, ArrowLeft, Lock, Plus, X, Loader2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import type { ForumCategory, ForumThread, User } from "@shared/schema";

export default function CategoryPage({ params }: { params: { slug: string } }) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [threadTitle, setThreadTitle] = useState("");
  const [threadContent, setThreadContent] = useState("");

  const { data: categoryData, isLoading: categoryLoading } = useQuery({
    queryKey: ['/api/forum/categories', params.slug],
    queryFn: async () => {
      const res = await fetch(`/api/forum/categories/${params.slug}`);
      if (!res.ok) throw new Error("Failed to load category");
      return res.json() as Promise<{ category: ForumCategory; threads: ForumThread[] }>;
    },
  });

  const { data: authData } = useQuery<{ user: User | null }>({
    queryKey: ['/api/auth/me'],
  });

  const user = authData?.user;
  const category = categoryData?.category;
  const threads = categoryData?.threads || [];

  const createThreadMutation = useMutation({
    mutationFn: async () => {
      if (!threadTitle.trim() || !threadContent.trim()) {
        throw new Error("Title and content are required");
      }
      return apiRequest("POST", "/api/forum/threads", {
        categoryId: category?.id,
        title: threadTitle,
        content: threadContent,
      });
    },
    onSuccess: () => {
      setShowCreateModal(false);
      setThreadTitle("");
      setThreadContent("");
      queryClient.invalidateQueries({ queryKey: ['/api/forum/categories', params.slug] });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title={`${category?.title || "Category"} - Message Board | In The Pocket`}
        description={category?.description || "Join our drumming community forum"}
      />
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-12 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <Link href="/board" data-testid="link-back-to-board">
                <Button
                  variant="ghost"
                  size="sm"
                  className="mb-4 -ml-2"
                  data-testid="button-back"
                >
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back to Board
                </Button>
              </Link>
              
              {categoryLoading ? (
                <div className="h-16 bg-muted rounded animate-pulse" />
              ) : category ? (
                <>
                  <h1 className="font-display text-5xl md:text-6xl tracking-tight mb-4">
                    {category.title}
                  </h1>
                  {category.description && (
                    <p className="text-lg text-muted-foreground max-w-2xl">
                      {category.description}
                    </p>
                  )}
                </>
              ) : (
                <h1 className="font-display text-5xl tracking-tight">Category Not Found</h1>
              )}
            </div>
          </div>
        </section>

        {/* Auth Notice */}
        {!user && (
          <section className="py-8 bg-muted/50">
            <div className="container mx-auto px-4">
              <Card className="p-4 flex items-center gap-4 max-w-4xl mx-auto border-primary/20 bg-primary/5">
                <Lock className="h-5 w-5 text-primary flex-shrink-0" />
                <p className="text-sm">
                  <strong className="text-primary">Sign in to create threads</strong> - Use Discord to start
                  discussions and reply to threads.
                </p>
              </Card>
            </div>
          </section>
        )}

        {/* Create Thread Button */}
        {user && (
          <section className="py-6 border-b border-border">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl mx-auto">
                <Button
                  size="lg"
                  data-testid="button-create-thread"
                  className="flex items-center gap-2"
                  onClick={() => setShowCreateModal(true)}
                >
                  <Plus className="h-5 w-5" />
                  Start a Thread
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Threads */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto space-y-4">
              {categoryLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="p-6 h-24 bg-muted animate-pulse" />
                  ))}
                </div>
              ) : threads.length === 0 ? (
                <Card className="p-12 text-center">
                  <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground mb-4">
                    No threads yet. Be the first to start a conversation!
                  </p>
                  {user && (
                    <Button data-testid="button-create-first-thread" onClick={() => setShowCreateModal(true)}>
                      Create First Thread
                    </Button>
                  )}
                </Card>
              ) : (
                threads.map((thread) => (
                  <Link key={thread.id} href={`/board/${params.slug}/${thread.id}`}>
                    <a data-testid={`link-thread-${thread.id}`}>
                      <Card
                        className="p-6 hover-elevate cursor-pointer transition-colors min-h-[100px]"
                        data-testid={`card-thread-${thread.id}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              {thread.isPinned && (
                                <Badge variant="default" data-testid="badge-pinned">
                                  Pinned
                                </Badge>
                              )}
                              {thread.isLocked && (
                                <Badge variant="secondary" data-testid="badge-locked">
                                  Locked
                                </Badge>
                              )}
                            </div>
                            <h3
                              className="font-semibold text-lg mb-2 line-clamp-2"
                              data-testid={`text-thread-title-${thread.id}`}
                            >
                              {thread.title}
                            </h3>
                            <p
                              className="text-muted-foreground text-sm line-clamp-2"
                              data-testid={`text-thread-preview-${thread.id}`}
                            >
                              {thread.content.substring(0, 150)}...
                            </p>
                          </div>

                          <Badge variant="outline" className="shrink-0 min-h-8">
                            View
                          </Badge>
                        </div>
                      </Card>
                    </a>
                  </Link>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Create Thread Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" data-testid="modal-create-thread">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-card border-b border-border p-6 flex items-center justify-between">
              <h2 className="font-semibold text-lg">Start a New Thread</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowCreateModal(false)}
                data-testid="button-close-modal"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createThreadMutation.mutate();
              }}
              className="p-6 space-y-4"
            >
              <div>
                <label htmlFor="title" className="block text-sm font-semibold mb-2">
                  Thread Title
                </label>
                <Input
                  id="title"
                  placeholder="What's your question or topic?"
                  value={threadTitle}
                  onChange={(e) => setThreadTitle(e.target.value)}
                  data-testid="input-thread-title"
                />
              </div>

              <div>
                <label htmlFor="content" className="block text-sm font-semibold mb-2">
                  Description
                </label>
                <Textarea
                  id="content"
                  placeholder="Share more details..."
                  value={threadContent}
                  onChange={(e) => setThreadContent(e.target.value)}
                  className="min-h-32"
                  data-testid="textarea-thread-content"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateModal(false)}
                  data-testid="button-cancel-thread"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createThreadMutation.isPending || !threadTitle.trim() || !threadContent.trim()}
                  data-testid="button-submit-thread"
                >
                  {createThreadMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Thread"
                  )}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      <Footer />
    </div>
  );
}
// Auto-exports as default
