import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageMeta } from "@/components/PageMeta";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { MessageCircle, ArrowLeft, Lock, Plus } from "lucide-react";
import type { ForumCategory, ForumThread, User } from "@shared/schema";

export default function CategoryPage({ params }: { params: { slug: string } }) {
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
                  onClick={() => {
                    // TODO: Implement thread creation modal
                    console.log("Open create thread modal");
                  }}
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
                    <Button data-testid="button-create-first-thread">
                      Create First Thread
                    </Button>
                  )}
                </Card>
              ) : (
                threads.map((thread) => (
                  <Card
                    key={thread.id}
                    className="p-6 hover-elevate cursor-pointer transition-colors min-h-[100px]"
                    data-testid={`card-thread-${thread.id}`}
                    onClick={() => {
                      // TODO: Navigate to thread detail when implemented
                      console.log("Navigate to thread:", thread.id);
                    }}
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
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
