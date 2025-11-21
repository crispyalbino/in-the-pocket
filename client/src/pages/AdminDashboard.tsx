import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageMeta } from "@/components/PageMeta";
import { Users, TrendingUp, BarChart3, FileText, Link as LinkIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

interface PlatformMetrics {
  platform: string;
  icon: string;
  views: number;
  followers?: number;
  engagement?: number;
  reach?: number;
}

export default function AdminDashboard() {
  // Mock analytics data - will connect to /api/admin/analytics
  const { data: analyticsData = {
    website: { views: 125430, bounce: 35.2 },
    tiktok: { views: 567890, followers: 12500, engagement: 8.5 },
    instagram: { followers: 8900, reach: 45000, engagement: 6.2 },
    youtube: { views: 234560, subscribers: 15200, engagement: 12.3 },
    discord: { members: 3450, activeMonthly: 1200, engagement: 42 },
    facebook: { followers: 5600, reach: 28000, engagement: 3.8 },
    search: { organic: 89340, ctr: 4.2 }
  } } = useQuery<any>({
    queryKey: ['/api/admin/analytics'],
    enabled: false,
  });

  const totalReach = (analyticsData.website?.views || 0) + 
                     (analyticsData.tiktok?.views || 0) + 
                     (analyticsData.instagram?.reach || 0) + 
                     (analyticsData.youtube?.views || 0) + 
                     (analyticsData.discord?.members || 0) * 100 +
                     (analyticsData.facebook?.reach || 0) +
                     (analyticsData.search?.organic || 0);

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Admin Dashboard - In The Pocket"
        description="Analytics and sponsorship management dashboard"
      />
      <Header />

      <div className="pt-16 pb-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <h1 className="font-display text-4xl md:text-5xl tracking-tight mb-2">
              Admin Dashboard
            </h1>
            <p className="text-lg text-muted-foreground">
              Track traffic metrics and manage sponsorship proposals
            </p>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="p-6" data-testid="stat-total-reach">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm text-muted-foreground">Total Reach</h3>
                <Users className="h-4 w-4 text-primary" />
              </div>
              <p className="font-display text-3xl font-bold">{(totalReach / 1000000).toFixed(1)}M</p>
              <p className="text-xs text-muted-foreground mt-2">Across all platforms</p>
            </Card>

            <Card className="p-6" data-testid="stat-website">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm text-muted-foreground">Website</h3>
                <BarChart3 className="h-4 w-4 text-primary" />
              </div>
              <p className="font-display text-3xl font-bold">{(analyticsData.website?.views / 1000).toFixed(0)}K</p>
              <p className="text-xs text-muted-foreground mt-2">Views this month</p>
            </Card>

            <Card className="p-6" data-testid="stat-youtube">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm text-muted-foreground">YouTube</h3>
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <p className="font-display text-3xl font-bold">{(analyticsData.youtube?.views / 1000).toFixed(0)}K</p>
              <p className="text-xs text-muted-foreground mt-2">Views</p>
            </Card>

            <Card className="p-6" data-testid="stat-engagement">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm text-muted-foreground">Avg Engagement</h3>
                <LinkIcon className="h-4 w-4 text-primary" />
              </div>
              <p className="font-display text-3xl font-bold">8.2%</p>
              <p className="text-xs text-muted-foreground mt-2">Across platforms</p>
            </Card>
          </div>

          {/* Platform Breakdown */}
          <div className="mb-8">
            <h2 className="font-display text-2xl mb-4">Platform Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Website */}
              <Card className="p-6 hover-elevate" data-testid="card-platform-website">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Website (inthepocketlive.com)</h3>
                  <Badge variant="secondary">Primary</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Views</span>
                    <span className="font-semibold">{analyticsData.website?.views?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bounce Rate</span>
                    <span className="font-semibold">{analyticsData.website?.bounce}%</span>
                  </div>
                </div>
              </Card>

              {/* TikTok */}
              <Card className="p-6 hover-elevate" data-testid="card-platform-tiktok">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">TikTok</h3>
                  <Badge variant="outline">All Hosts</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Views</span>
                    <span className="font-semibold">{analyticsData.tiktok?.views?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Followers</span>
                    <span className="font-semibold">{analyticsData.tiktok?.followers?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Engagement</span>
                    <span className="font-semibold">{analyticsData.tiktok?.engagement}%</span>
                  </div>
                </div>
              </Card>

              {/* Instagram */}
              <Card className="p-6 hover-elevate" data-testid="card-platform-instagram">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Instagram</h3>
                  <Badge variant="outline">Show + Hosts</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reach</span>
                    <span className="font-semibold">{analyticsData.instagram?.reach?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Followers</span>
                    <span className="font-semibold">{analyticsData.instagram?.followers?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Engagement</span>
                    <span className="font-semibold">{analyticsData.instagram?.engagement}%</span>
                  </div>
                </div>
              </Card>

              {/* YouTube */}
              <Card className="p-6 hover-elevate" data-testid="card-platform-youtube">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">YouTube</h3>
                  <Badge variant="outline">Show + Hosts</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Views</span>
                    <span className="font-semibold">{analyticsData.youtube?.views?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subscribers</span>
                    <span className="font-semibold">{analyticsData.youtube?.subscribers?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Engagement</span>
                    <span className="font-semibold">{analyticsData.youtube?.engagement}%</span>
                  </div>
                </div>
              </Card>

              {/* Discord */}
              <Card className="p-6 hover-elevate" data-testid="card-platform-discord">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Discord</h3>
                  <Badge variant="outline">Community</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Members</span>
                    <span className="font-semibold">{analyticsData.discord?.members?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Active Monthly</span>
                    <span className="font-semibold">{analyticsData.discord?.activeMonthly?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Engagement</span>
                    <span className="font-semibold">{analyticsData.discord?.engagement}%</span>
                  </div>
                </div>
              </Card>

              {/* Facebook */}
              <Card className="p-6 hover-elevate" data-testid="card-platform-facebook">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Facebook</h3>
                  <Badge variant="outline">All Pages</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reach</span>
                    <span className="font-semibold">{analyticsData.facebook?.reach?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Followers</span>
                    <span className="font-semibold">{analyticsData.facebook?.followers?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Engagement</span>
                    <span className="font-semibold">{analyticsData.facebook?.engagement}%</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-4">
            <Link href="/admin/sponsorship-builder">
              <Button data-testid="button-new-proposal">
                <FileText className="h-4 w-4 mr-2" />
                Create Sponsorship Proposal
              </Button>
            </Link>
            <Button variant="outline" data-testid="button-export-metrics">
              <LinkIcon className="h-4 w-4 mr-2" />
              Export Metrics
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
