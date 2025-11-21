import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageMeta } from "@/components/PageMeta";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Link as LinkIcon, Loader2, AlertCircle, RefreshCw, Image as ImageIcon, Download, Mail, Copy } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

interface Proposal {
  id: number;
  title: string;
  companyName: string;
  contactEmail?: string;
  companyLogo?: string;
  tier: string;
  status: string;
  createdAt: string;
}

export default function AdminProposals() {
  const { toast } = useToast();
  const { isLoading: authLoading, isAdmin } = useRequireAdmin();
  const [sendConfirmProposal, setSendConfirmProposal] = useState<Proposal | null>(null);

  const { data: proposals, isLoading, error, refetch } = useQuery<Proposal[]>({
    queryKey: ["/api/admin/sponsorship-proposals"],
    enabled: isAdmin,
  });

  const updateProposal = useMutation({
    mutationFn: (payload: { id: number; status: string }) =>
      apiRequest("PATCH", `/api/admin/sponsorship-proposals/${payload.id}`, { status: payload.status }).then(res => res.json()),
    onSuccess: (data, variables) => {
      toast({ title: "Success", description: `Proposal status updated to ${variables.status}` });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sponsorship-proposals"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update proposal status", variant: "destructive" });
    },
  });

  const sendProposal = useMutation({
    mutationFn: (id: number) =>
      apiRequest("POST", `/api/admin/sponsorship-proposals/${id}/send`, {}).then(res => res.json()),
    onSuccess: (data, variables) => {
      toast({ title: "Success", description: "Proposal email sent successfully" });
      setSendConfirmProposal(null);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/sponsorship-proposals"] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to send proposal email", variant: "destructive" });
    },
  });

  const generateShareLink = useMutation({
    mutationFn: (id: number) =>
      apiRequest("POST", `/api/admin/sponsorship-proposals/${id}/share`, {}).then(res => res.json()),
    onSuccess: async (data) => {
      const shareUrl: string = data.shareUrl;
      
      // Try to copy to clipboard
      if (navigator?.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(shareUrl);
          toast({ title: "Success", description: "Public link copied to clipboard" });
        } catch (err) {
          // Fallback: show alert with URL
          alert(`Share URL:\n${shareUrl}`);
          toast({ title: "Copied", description: "Link shown in alert - please copy manually" });
        }
      } else {
        // Fallback for older browsers
        alert(`Share URL:\n${shareUrl}`);
        toast({ title: "Copied", description: "Link shown in alert - please copy manually" });
      }
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate share link", variant: "destructive" });
    },
  });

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
        title="Sponsorship Proposals - Admin - In The Pocket"
        description="Manage sponsorship proposal status"
      />
      <Header />

      <div className="pt-16 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="mb-12 pb-8 border-b border-border/50">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-display text-4xl md:text-5xl tracking-tight mb-3 leading-tight">
                  Sponsorship Proposals
                </h1>
                <p className="text-lg text-muted-foreground">
                  Manage and track sponsorship proposals
                </p>
              </div>
              <Link href="/admin/dashboard">
                <Button variant="outline" className="flex items-center gap-2" data-testid="button-back-to-dashboard">
                  <LinkIcon className="h-4 w-4" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
            </div>
          )}

          {/* Error State */}
          {error && (
            <Card className="p-6 mb-6 border-destructive/50 bg-destructive/5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                  <div>
                    <h3 className="font-semibold text-destructive">Failed to load proposals</h3>
                    <p className="text-sm text-muted-foreground">Please try again</p>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => refetch()}
                  data-testid="button-retry-proposals"
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          )}

          {/* Empty State */}
          {!isLoading && !error && (!proposals || proposals.length === 0) && (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground mb-4">No sponsorship proposals yet</p>
              <Link href="/admin/sponsorship-builder">
                <Button data-testid="button-create-first-proposal">Create First Proposal</Button>
              </Link>
            </Card>
          )}

          {/* Proposals List */}
          {!isLoading && !error && proposals && proposals.length > 0 && (
            <div className="space-y-4">
              {proposals.map((proposal) => (
                <Card 
                  key={proposal.id} 
                  className="p-6 hover-elevate transition-all"
                  data-testid={`card-proposal-${proposal.id}`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-8 gap-4 items-center">
                    {/* Logo */}
                    <div data-testid={`logo-cell-${proposal.id}`}>
                      <p className="text-xs text-muted-foreground mb-1">Logo</p>
                      {proposal.companyLogo ? (
                        <a href={proposal.companyLogo} target="_blank" rel="noopener noreferrer" className="inline-block">
                          <img 
                            src={proposal.companyLogo} 
                            alt="Company logo" 
                            className="h-8 w-auto rounded-sm border border-border/50 hover-elevate cursor-pointer"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </a>
                      ) : (
                        <ImageIcon className="h-5 w-5 text-muted-foreground/50" />
                      )}
                    </div>

                    {/* Title */}
                    <div data-testid={`text-title-${proposal.id}`}>
                      <p className="text-xs text-muted-foreground mb-1">Title</p>
                      <p className="font-semibold text-sm">{proposal.title}</p>
                    </div>

                    {/* Company */}
                    <div data-testid={`text-company-${proposal.id}`}>
                      <p className="text-xs text-muted-foreground mb-1">Company</p>
                      <p className="font-semibold text-sm">{proposal.companyName}</p>
                    </div>

                    {/* Email */}
                    <div data-testid={`text-email-${proposal.id}`}>
                      <p className="text-xs text-muted-foreground mb-1">Email</p>
                      <p className="text-sm break-all">{proposal.contactEmail || "—"}</p>
                    </div>

                    {/* Tier */}
                    <div data-testid={`text-tier-${proposal.id}`}>
                      <p className="text-xs text-muted-foreground mb-1">Tier</p>
                      <Badge variant="outline" className="capitalize">
                        {proposal.tier}
                      </Badge>
                    </div>

                    {/* Status Dropdown */}
                    <div data-testid={`select-status-${proposal.id}`}>
                      <p className="text-xs text-muted-foreground mb-1">Status</p>
                      <Select
                        value={proposal.status}
                        onValueChange={(value) => {
                          updateProposal.mutate({ id: proposal.id, status: value });
                        }}
                        disabled={updateProposal.isPending}
                      >
                        <SelectTrigger className="w-full" data-testid={`trigger-status-${proposal.id}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="sent">Sent</SelectItem>
                          <SelectItem value="accepted">Accepted</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Date */}
                    <div data-testid={`text-date-${proposal.id}`}>
                      <p className="text-xs text-muted-foreground mb-1">Created</p>
                      <p className="text-sm">
                        {new Date(proposal.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2" data-testid={`actions-cell-${proposal.id}`}>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Email</p>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => setSendConfirmProposal(proposal)}
                          disabled={sendProposal.isPending || !proposal.contactEmail || proposal.status === "sent"}
                          data-testid={`button-send-email-${proposal.id}`}
                          title={!proposal.contactEmail ? "No contact email" : proposal.status === "sent" ? "Already sent" : "Send email"}
                        >
                          {sendProposal.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Mail className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Share</p>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => generateShareLink.mutate(proposal.id)}
                          disabled={generateShareLink.isPending}
                          data-testid={`button-copy-link-${proposal.id}`}
                          title="Copy public share link"
                        >
                          {generateShareLink.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">PDF</p>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => {
                            window.open(`/api/admin/sponsorship-proposals/${proposal.id}/pdf?admin_token=${localStorage.getItem('admin_token') || ''}`, '_blank');
                          }}
                          data-testid={`button-download-pdf-${proposal.id}`}
                          title="Download PDF"
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Send Confirmation Dialog */}
      <AlertDialog open={!!sendConfirmProposal} onOpenChange={(open) => !open && setSendConfirmProposal(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Send Proposal Email?</AlertDialogTitle>
            <AlertDialogDescription>
              Send the sponsorship proposal to <span className="font-semibold text-foreground">{sendConfirmProposal?.contactEmail}</span> for{" "}
              <span className="font-semibold text-foreground">{sendConfirmProposal?.companyName}</span>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-3 justify-end">
            <AlertDialogCancel data-testid="button-cancel-send">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (sendConfirmProposal) {
                  sendProposal.mutate(sendConfirmProposal.id);
                }
              }}
              disabled={sendProposal.isPending}
              data-testid="button-confirm-send"
            >
              {sendProposal.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Sending...
                </>
              ) : (
                "Send"
              )}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
}
// Auto-exports as default
