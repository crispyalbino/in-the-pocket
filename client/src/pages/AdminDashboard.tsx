import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PageMeta } from "@/components/PageMeta";
import { Users, TrendingUp, BarChart3, FileText, Link as LinkIcon, Loader2, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { useState } from "react";
import { BarChart, Bar, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface AnalyticsData {
  totalReach: number;
  platforms: {
    website?: Record<string, number>;
    tiktok?: Record<string, number>;
    instagram?: Record<string, number>;
    youtube?: Record<string, number>;
    discord?: Record<string, number>;
    facebook?: Record<string, number>;
  };
}

export default function AdminDashboard() {
  const { isLoading: authLoading, isAdmin } = useRequireAdmin();
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  const { data: response, isLoading: analyticsLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/admin/analytics", fromDate, toDate],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (fromDate) params.append("from", fromDate);
      if (toDate) params.append("to", toDate);
      const res = await fetch(`/api/admin/analytics?${params}`);
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return res.json();
    },
    enabled: isAdmin,
  });

  const analyticsData = response?.platforms || {
    website: { views: 125430 },
    tiktok: { views: 567890, followers: 12500 },
    instagram: { reach: 45000, followers: 8900 },
    youtube: { views: 234560, subscribers: 15200 },
    discord: { members: 3450 },
    facebook: { reach: 28000, followers: 5600 },
  };

  // Prepare chart data for reach by platform
  const chartData = [
    { platform: "Website", reach: analyticsData.website?.views || 0 },
    { platform: "TikTok", reach: analyticsData.tiktok?.views || 0 },
    { platform: "Instagram", reach: analyticsData.instagram?.reach || 0 },
    { platform: "YouTube", reach: analyticsData.youtube?.views || 0 },
    { platform: "Discord", reach: analyticsData.discord?.members || 0 },
    { platform: "Facebook", reach: analyticsData.facebook?.reach || 0 },
  ];

  // Mock trend data (placeholder for time-series analysis)
  const trendData = [
    { week: "Week 1", reach: 450000 },
    { week: "Week 2", reach: 520000 },
    { week: "Week 3", reach: 485000 },
    { week: "Week 4", reach: 650000 },
    { week: "Week 5", reach: 720000 },
    { week: "Week 6", reach: 780000 },
  ];

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-32 pb-12">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-2xl font-bold mb-2">Admin Access Required</h1>
            <p className="text-muted-foreground">You need admin privileges to access this page.</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Admin Dashboard - In The Pocket"
        description="Analytics and sponsorship management dashboard"
      />
      <Header />

      <div className="pt-16 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-12 pb-8 border-b border-border/50">
            <h1 className="font-display text-4xl md:text-5xl tracking-tight mb-3 leading-tight">
              Admin Dashboard
            </h1>
            <p className="text-lg text-muted-foreground">
              Track traffic metrics and manage sponsorship proposals
            </p>
          </div>

          {/* Date Range Filter */}
          <div className="mb-8 p-6 bg-card border border-border/50 rounded-lg">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
              <div className="flex-1">
                <label className="block text-sm font-semibold mb-2" htmlFor="from-date">
                  From Date
                </label>
                <Input
                  id="from-date"
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  data-testid="input-from-date"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-semibold mb-2" htmlFor="to-date">
                  To Date
                </label>
                <Input
                  id="to-date"
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  data-testid="input-to-date"
                />
              </div>
              {(fromDate || toDate) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFromDate("");
                    setToDate("");
                  }}
                  data-testid="button-clear-dates"
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear
                </Button>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-3" data-testid="text-date-range-label">
              {fromDate || toDate
                ? `Showing metrics from ${fromDate || "earliest"} to ${toDate || "latest"}`
                : "Showing all-time metrics"}
            </p>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <Card className="p-6" data-testid="stat-total-reach">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm text-muted-foreground">Total Reach</h3>
                <Users className="h-4 w-4 text-primary" />
              </div>
              <p className="font-display text-3xl font-bold">
                {analyticsLoading ? (
                  <Loader2 className="h-8 w-8 animate-spin inline" />
                ) : (
                  `${((response?.totalReach || 0) / 1000000).toFixed(1)}M`
                )}
              </p>
              <p className="text-xs text-muted-foreground mt-2">Across all platforms</p>
            </Card>

            <Card className="p-6" data-testid="stat-website">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm text-muted-foreground">Website</h3>
                <BarChart3 className="h-4 w-4 text-primary" />
              </div>
              <p className="font-display text-3xl font-bold">
                {analyticsLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin inline" />
                ) : (
                  `${((analyticsData.website?.views || 0) / 1000).toFixed(0)}K`
                )}
              </p>
              <p className="text-xs text-muted-foreground mt-2">Views this month</p>
            </Card>

            <Card className="p-6" data-testid="stat-youtube">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm text-muted-foreground">YouTube</h3>
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
              <p className="font-display text-3xl font-bold">
                {analyticsLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin inline" />
                ) : (
                  `${((analyticsData.youtube?.views || 0) / 1000).toFixed(0)}K`
                )}
              </p>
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
          <div className="mb-12 pb-8 border-b border-border/50">
            <h2 className="font-display text-2xl mb-6 font-semibold">Platform Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Website */}
              <Card className="p-6 hover-elevate transition-all" data-testid="card-platform-website">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-semibold text-base">Website (inthepocketlive.com)</h3>
                  <Badge variant="secondary">Primary</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Views</span>
                    <span className="font-semibold">{(analyticsData.website?.views || 0).toLocaleString()}</span>
                  </div>
                </div>
              </Card>

              {/* TikTok */}
              <Card className="p-6 hover-elevate transition-all" data-testid="card-platform-tiktok">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-semibold text-base">TikTok</h3>
                  <Badge variant="outline">All Hosts</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Views</span>
                    <span className="font-semibold">{(analyticsData.tiktok?.views || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Followers</span>
                    <span className="font-semibold">{(analyticsData.tiktok?.followers || 0).toLocaleString()}</span>
                  </div>
                </div>
              </Card>

              {/* Instagram */}
              <Card className="p-6 hover-elevate transition-all" data-testid="card-platform-instagram">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-semibold text-base">Instagram</h3>
                  <Badge variant="outline">Show + Hosts</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reach</span>
                    <span className="font-semibold">{(analyticsData.instagram?.reach || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Followers</span>
                    <span className="font-semibold">{(analyticsData.instagram?.followers || 0).toLocaleString()}</span>
                  </div>
                </div>
              </Card>

              {/* YouTube */}
              <Card className="p-6 hover-elevate transition-all" data-testid="card-platform-youtube">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-semibold text-base">YouTube</h3>
                  <Badge variant="outline">Show + Hosts</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Views</span>
                    <span className="font-semibold">{(analyticsData.youtube?.views || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subscribers</span>
                    <span className="font-semibold">{(analyticsData.youtube?.subscribers || 0).toLocaleString()}</span>
                  </div>
                </div>
              </Card>

              {/* Discord */}
              <Card className="p-6 hover-elevate transition-all" data-testid="card-platform-discord">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-semibold text-base">Discord</h3>
                  <Badge variant="outline">Community</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Members</span>
                    <span className="font-semibold">{(analyticsData.discord?.members || 0).toLocaleString()}</span>
                  </div>
                </div>
              </Card>

              {/* Facebook */}
              <Card className="p-6 hover-elevate transition-all" data-testid="card-platform-facebook">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-semibold text-base">Facebook</h3>
                  <Badge variant="outline">All Pages</Badge>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reach</span>
                    <span className="font-semibold">{(analyticsData.facebook?.reach || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Followers</span>
                    <span className="font-semibold">{(analyticsData.facebook?.followers || 0).toLocaleString()}</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Charts Section */}
          <div className="mb-12">
            <h2 className="font-display text-2xl mb-6 font-semibold">Analytics Charts</h2>
            
            {/* Reach by Platform Bar Chart */}
            <Card className="p-6 mb-8" data-testid="card-reach-chart">
              <h3 className="font-semibold text-lg mb-6">Reach by Platform</h3>
              {analyticsLoading ? (
                <div className="h-80 flex items-center justify-center text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin mr-2" />
                  Loading chart...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart
                    data={chartData}
                    margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                      dataKey="platform"
                      angle={-45}
                      textAnchor="end"
                      height={100}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    />
                    <YAxis
                      label={{ value: "Reach", angle: -90, position: "insideLeft" }}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: `1px solid var(--border)`,
                        borderRadius: "6px",
                      }}
                      formatter={(value) => `${(value as number).toLocaleString()}`}
                    />
                    <Bar
                      dataKey="reach"
                      fill="hsl(var(--primary))"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>

            {/* Total Reach Trend (Placeholder) */}
            <Card className="p-6" data-testid="card-trend-chart">
              <h3 className="font-semibold text-lg mb-2">Total Reach Trend</h3>
              <p className="text-xs text-muted-foreground mb-6">Sample trend data (placeholder)</p>
              {analyticsLoading ? (
                <div className="h-80 flex items-center justify-center text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin mr-2" />
                  Loading chart...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart
                    data={trendData}
                    margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                      dataKey="week"
                      tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    />
                    <YAxis
                      label={{ value: "Reach", angle: -90, position: "insideLeft" }}
                      tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: `1px solid var(--border)`,
                        borderRadius: "6px",
                      }}
                      formatter={(value) => `${(value as number).toLocaleString()}`}
                    />
                    <Legend wrapperStyle={{ color: "var(--muted-foreground)" }} />
                    <Line
                      type="monotone"
                      dataKey="reach"
                      stroke="hsl(var(--primary))"
                      dot={{ fill: "hsl(var(--primary))" }}
                      strokeWidth={2}
                      name="Weekly Reach"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </Card>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-4 pt-4">
            <Link href="/admin/sponsorship-builder">
              <Button data-testid="button-new-proposal">
                <FileText className="h-4 w-4 mr-2" />
                Create Sponsorship Proposal
              </Button>
            </Link>
            <Link href="/admin/proposals">
              <Button variant="outline" data-testid="button-view-proposals">
                <FileText className="h-4 w-4 mr-2" />
                View All Proposals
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
// Auto-exports as default
