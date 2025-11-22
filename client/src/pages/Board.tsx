import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageMeta } from "@/components/PageMeta";
import { MessageCircle, Users, Lock, LogOut, Settings } from "lucide-react";
import { SiDiscord } from "react-icons/si";
import { useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import type { ForumCategory, User } from "@shared/schema";

export default function Board() {
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery<ForumCategory[]>({
    queryKey: ['/api/forum/categories'],
  });

  const { data: authData } = useQuery<{ user: User | null }>({
    queryKey: ['/api/auth/me'],
  });

  const user = authData?.user;
  const categories = categoriesData || [];

  const handleLogout = async (e?: React.MouseEvent) => {
    e?.preventDefault();
    try {
      await apiRequest("POST", "/api/auth/logout");
      queryClient.clear();
      setTimeout(() => {
        window.location.href = "/board";
      }, 100);
    } catch (error) {
      console.error("Logout failed:", error);
      window.location.href = "/board";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Message Board - In The Pocket"
        description="Join thousands of drummers in our community! Discuss episodes, share tips, talk gear, and connect with fellow percussionists. Your drumming family awaits."
        keywords="drumming community, drum forum, drummer discussions, percussion community, drumming message board"
      />
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div>
                <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
                  Message Board
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl">
                  Join the conversation. Connect with fellow drummers, share your knowledge, and be
                  part of our community.
                </p>
              </div>

              {user ? (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    {user.avatar && (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-10 h-10 rounded-full"
                        data-testid="img-user-avatar"
                      />
                    )}
                    <div>
                      <p className="font-semibold" data-testid="text-username">{user.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {user.role === 'ADMIN' && <Badge variant="default" className="mr-2">Admin</Badge>}
                        Logged in
                      </p>
                    </div>
                  </div>
                  {user.role === 'ADMIN' && (
                    <Link href="/admin/dashboard">
                      <Button
                        size="lg"
                        variant="default"
                        data-testid="button-admin-dashboard"
                        className="flex items-center gap-2"
                      >
                        <Settings className="h-5 w-5" />
                        Admin
                      </Button>
                    </Link>
                  )}
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={(e) => handleLogout(e)}
                    data-testid="button-logout"
                    className="flex items-center gap-2 cursor-pointer"
                    type="button"
                  >
                    <LogOut className="h-5 w-5" />
                    Logout
                  </Button>
                </div>
              ) : (
                <Button
                  size="lg"
                  variant="default"
                  data-testid="button-login-discord"
                  className="flex items-center gap-2"
                  onClick={() => window.location.href = '/api/auth/discord/login'}
                >
                  <SiDiscord className="h-5 w-5" />
                  Sign In with Discord
                </Button>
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
                  <strong className="text-primary">Discord login required</strong> - Sign in with
                  Discord to create threads, post replies, and react to posts.
                </p>
              </Card>
            </div>
          </section>
        )}

        {/* Categories */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto space-y-4">
              {categoriesLoading ? (
                <div className="text-center py-12 text-muted-foreground">
                  Loading categories...
                </div>
              ) : categories.length === 0 ? (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">
                    No forum categories yet. Check back soon!
                  </p>
                </Card>
              ) : (
                categories.map((category) => (
                  <Link key={category.id} href={`/board/${category.slug}`} data-testid={`link-category-${category.slug}`}>
                    <a>
                      <Card
                        className="p-6 hover-elevate cursor-pointer min-h-[88px]"
                        data-testid={`card-category-${category.slug}`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <MessageCircle className="h-5 w-5 text-primary" />
                              <h3 className="font-semibold text-xl">{category.title}</h3>
                            </div>
                            <p className="text-muted-foreground text-sm mb-3">
                              {category.description}
                            </p>
                            
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1.5">
                                <MessageCircle className="h-4 w-4" />
                                <span>Coming soon</span>
                              </div>
                            </div>
                          </div>

                          <Badge variant="secondary" className="shrink-0 min-h-8">
                            View
                          </Badge>
                        </div>
                      </Card>
                    </a>
                  </Link>
                ))
              )}
            </div>

            {/* Community Guidelines */}
            <Card className="p-6 md:p-8 max-w-4xl mx-auto mt-12">
              <h3 className="font-semibold text-lg mb-4">Community Guidelines</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                  <span>Be respectful and courteous to all community members</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                  <span>Stay on topic and keep discussions relevant to drumming</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                  <span>No spam, self-promotion, or inappropriate content</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                  <span>Report any issues to moderators</span>
                </li>
              </ul>
            </Card>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
