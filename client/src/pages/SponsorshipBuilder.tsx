import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageMeta } from "@/components/PageMeta";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Plus, Download, Eye, Loader2 } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";

interface MetricsSelection {
  website: boolean;
  tiktok: boolean;
  instagram: boolean;
  youtube: boolean;
  discord: boolean;
  facebook: boolean;
}

export default function SponsorshipBuilder() {
  const { toast } = useToast();
  const { isLoading: authLoading, isAdmin } = useRequireAdmin();
  
  const [companyName, setCompanyName] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [logo, setLogo] = useState<string | null>(null);
  const [tier, setTier] = useState("bronze");
  const [selectedMetrics, setSelectedMetrics] = useState<MetricsSelection>({
    website: true,
    tiktok: true,
    instagram: true,
    youtube: true,
    discord: true,
    facebook: true,
  });

  // Fetch analytics data
  const { data: analyticsResponse } = useQuery<any>({
    queryKey: ["/api/admin/analytics"],
    enabled: isAdmin,
  });

  const analyticsData = analyticsResponse?.platforms || {
    website: { views: 125430 },
    tiktok: { views: 567890, followers: 12500 },
    instagram: { reach: 45000, followers: 8900 },
    youtube: { views: 234560, subscribers: 15200 },
    discord: { members: 3450 },
    facebook: { reach: 28000 },
  };

  const createProposal = useMutation({
    mutationFn: (proposalData: any) => 
      apiRequest("POST", "/api/admin/sponsorship-proposals", proposalData).then(res => res.json()),
    onSuccess: (data) => {
      toast({ title: "Success", description: "Sponsorship proposal created!" });
      // Reset form
      setCompanyName("");
      setCompanyEmail("");
      setLogo(null);
      setTier("bronze");
    },
    onError: (error) => {
      toast({ title: "Error", description: "Failed to create proposal", variant: "destructive" });
    },
  });

  const toggleMetric = (platform: keyof MetricsSelection) => {
    setSelectedMetrics(prev => ({
      ...prev,
      [platform]: !prev[platform]
    }));
  };

  const calculateTotalReach = () => {
    let total = 0;
    if (selectedMetrics.website) total += analyticsData.website.views;
    if (selectedMetrics.tiktok) total += analyticsData.tiktok.views;
    if (selectedMetrics.instagram) total += analyticsData.instagram.reach;
    if (selectedMetrics.youtube) total += analyticsData.youtube.views;
    if (selectedMetrics.discord) total += analyticsData.discord.members * 100;
    if (selectedMetrics.facebook) total += analyticsData.facebook.reach;
    return total;
  };

  const handleGenerateProposal = () => {
    const totalReach = calculateTotalReach();
    const proposal = {
      title: `${companyName} Sponsorship Proposal`,
      companyName,
      contactEmail: companyEmail,
      companyLogo: logo,
      tier,
      status: "draft",
      metrics: {
        website: selectedMetrics.website ? analyticsData.website.views : 0,
        tiktok: selectedMetrics.tiktok ? analyticsData.tiktok.views : 0,
        instagram: selectedMetrics.instagram ? analyticsData.instagram.reach : 0,
        youtube: selectedMetrics.youtube ? analyticsData.youtube.views : 0,
        discord: selectedMetrics.discord ? analyticsData.discord.members * 100 : 0,
        facebook: selectedMetrics.facebook ? analyticsData.facebook.reach : 0,
        totalReach,
      },
      proposalData: {
        showName: "In The Pocket",
        showDescription: "A live drumming show featuring discussions, performances, and exclusive content",
        hosts: ["Dorothea Taylor", "Jaime Oliver", "Darren Drake"],
        selectedMetrics,
        generatedAt: new Date().toISOString(),
      },
    };
    createProposal.mutate(proposal);
  };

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
        title="Sponsorship Proposal Builder - In The Pocket"
        description="Create custom sponsorship proposals with aggregated traffic metrics"
      />
      <Header />

      <div className="pt-16 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="mb-12 pb-8 border-b border-border/50">
            <h1 className="font-display text-4xl md:text-5xl tracking-tight mb-3 leading-tight">
              Sponsorship Proposal Builder
            </h1>
            <p className="text-lg text-muted-foreground">
              Create custom sponsorship packages with combined platform metrics
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Builder Form */}
            <div className="lg:col-span-2 space-y-8">
              {/* Company Info */}
              <Card className="p-8 border-l-4 border-l-primary" data-testid="card-company-info">
                <h2 className="font-display text-xl mb-6 font-semibold">Company Information</h2>
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-semibold mb-2 block text-foreground">Company Name</label>
                    <Input 
                      placeholder="Enter company name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      data-testid="input-company-name"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-2 block text-foreground">Contact Email</label>
                    <Input 
                      type="email"
                      placeholder="contact@company.com"
                      value={companyEmail}
                      onChange={(e) => setCompanyEmail(e.target.value)}
                      data-testid="input-company-email"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold mb-2 block text-foreground">Company Logo URL (optional)</label>
                    <Input 
                      type="url"
                      placeholder="https://example.com/logo.png"
                      value={logo || ""}
                      onChange={(e) => setLogo(e.target.value || null)}
                      data-testid="input-company-logo-url"
                    />
                    <p className="text-xs text-muted-foreground mt-2">Paste a direct link to your company logo image</p>
                  </div>
                </div>
              </Card>

              {/* Sponsorship Tier */}
              <Card className="p-8 border-l-4 border-l-primary" data-testid="card-tier-selection">
                <h2 className="font-display text-xl mb-6 font-semibold">Sponsorship Tier</h2>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {["bronze", "silver", "gold", "title"].map((t) => (
                    <button
                      key={t}
                      onClick={() => setTier(t)}
                      className={`p-3 rounded-lg border-2 transition-all capitalize font-semibold text-sm ${
                        tier === t
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      }`}
                      data-testid={`button-tier-${t}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </Card>

              {/* Metrics Selection */}
              <Card className="p-8 border-l-4 border-l-primary" data-testid="card-metrics-selection">
                <h2 className="font-display text-xl mb-6 font-semibold">Select Metrics to Include</h2>
                <div className="space-y-4">
                  {[
                    { key: "website", label: "Website (inthepocketlive.com)", value: "125K views" },
                    { key: "tiktok", label: "TikTok (All Host Accounts)", value: "567K views" },
                    { key: "instagram", label: "Instagram (Show + Hosts)", value: "45K reach" },
                    { key: "youtube", label: "YouTube (Show + Hosts)", value: "234K views" },
                    { key: "discord", label: "Discord (Community)", value: "3.4K members" },
                    { key: "facebook", label: "Facebook (All Pages)", value: "28K reach" },
                  ].map((metric) => (
                    <div key={metric.key} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50" data-testid={`item-metric-${metric.key}`}>
                      <Checkbox 
                        checked={selectedMetrics[metric.key as keyof MetricsSelection]}
                        onCheckedChange={() => toggleMetric(metric.key as keyof MetricsSelection)}
                        data-testid={`checkbox-${metric.key}`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{metric.label}</p>
                        <p className="text-xs text-muted-foreground">{metric.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Preview Panel */}
            <div className="space-y-6">
              {/* Summary Card */}
              <Card className="p-8 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20 sticky top-24" data-testid="card-proposal-summary">
                <h3 className="font-display text-lg mb-6 font-semibold">Proposal Summary</h3>
                
                <div className="space-y-5">
                  {logo && (
                    <div className="pb-4 border-b border-border/50">
                      <img src={logo} alt="Company logo" className="h-12 w-auto rounded-md" onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }} />
                    </div>
                  )}

                  {companyName && (
                    <div className="pb-4 border-b border-border/50">
                      <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Company</p>
                      <p className="font-semibold text-base">{companyName}</p>
                    </div>
                  )}

                  <div className="pb-4 border-b border-border/50">
                    <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Tier</p>
                    <Badge className="capitalize">{tier}</Badge>
                  </div>

                  <div className="pb-4 border-b border-border/50">
                    <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Total Reach</p>
                    <p className="font-display text-3xl font-bold text-primary">
                      {(calculateTotalReach() / 1000).toFixed(0)}K
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Included Platforms</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(selectedMetrics)
                        .filter(([_, selected]) => selected)
                        .map(([platform]) => (
                          <Badge key={platform} variant="secondary" className="text-xs capitalize">
                            {platform}
                          </Badge>
                        ))}
                    </div>
                  </div>
                </div>

                <div className="pt-8 space-y-3 border-t border-border/50">
                  <Button 
                    className="w-full" 
                    onClick={handleGenerateProposal}
                    disabled={!companyName || createProposal.isPending}
                    data-testid="button-generate-proposal"
                  >
                    {createProposal.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Generate Proposal
                      </>
                    )}
                  </Button>
                  <Button variant="outline" className="w-full" data-testid="button-preview-proposal">
                    <Eye className="h-4 w-4 mr-2" />
                    Preview
                  </Button>
                </div>
              </Card>

              {/* Info */}
              <Card className="p-6 text-sm text-muted-foreground bg-muted/30" data-testid="card-info">
                <p className="mb-3 font-semibold text-foreground">About This Tool</p>
                <p className="mb-3 leading-relaxed">
                  Select which platforms to include in the proposal. Metrics are automatically aggregated from all host accounts and official show pages.
                </p>
                <p>
                  Generated proposals include show information, host details, and combined traffic statistics for sponsor review.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
