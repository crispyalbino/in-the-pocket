import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";

export default function AdminSetup() {
  const [adminToken, setAdminToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{
    hosts?: { success: boolean; message: string };
    videos?: { success: boolean; message: string };
  }>({});

  const setupProduction = async () => {
    if (!adminToken) {
      alert("Please enter your admin token");
      return;
    }

    setIsLoading(true);
    setStatus({});

    try {
      // Step 1: Add hosts
      const hostsResponse = await fetch(`/api/admin/seed-hosts?admin_token=${adminToken}`);
      const hostsData = await hostsResponse.json();
      setStatus(prev => ({ ...prev, hosts: { success: hostsResponse.ok, message: hostsData.message || hostsData.error } }));

      // Step 2: Import videos
      const videosResponse = await fetch(`/api/cron/refresh-youtube?admin_token=${adminToken}`);
      const videosData = await videosResponse.json();
      setStatus(prev => ({ ...prev, videos: { success: videosResponse.ok, message: videosData.message || videosData.error || `Imported ${videosData.imported || 0} videos` } }));

    } catch (error: any) {
      setStatus(prev => ({ ...prev, videos: { success: false, message: error.message } }));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Production Setup</CardTitle>
          <CardDescription>
            Set up your production database with one click
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="token">Admin Token</Label>
            <Input
              id="token"
              type="password"
              placeholder="Enter your ADMIN_TOKEN"
              value={adminToken}
              onChange={(e) => setAdminToken(e.target.value)}
              data-testid="input-admin-token"
            />
            <p className="text-sm text-muted-foreground">
              Find this in your Replit Secrets
            </p>
          </div>

          <Button
            onClick={setupProduction}
            disabled={isLoading || !adminToken}
            className="w-full"
            size="lg"
            data-testid="button-setup"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Setting up...
              </>
            ) : (
              "Setup Production Site"
            )}
          </Button>

          {/* Status Messages */}
          {status.hosts && (
            <div className={`flex items-start gap-2 p-3 rounded-lg ${status.hosts.success ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
              {status.hosts.success ? (
                <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
              )}
              <div>
                <div className="font-medium">Hosts</div>
                <div className="text-sm opacity-90">{status.hosts.message}</div>
              </div>
            </div>
          )}

          {status.videos && (
            <div className={`flex items-start gap-2 p-3 rounded-lg ${status.videos.success ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
              {status.videos.success ? (
                <CheckCircle2 className="h-5 w-5 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
              )}
              <div>
                <div className="font-medium">Videos</div>
                <div className="text-sm opacity-90">{status.videos.message}</div>
              </div>
            </div>
          )}

          {status.hosts?.success && status.videos?.success && (
            <div className="text-center space-y-2 pt-4">
              <p className="text-lg font-semibold text-green-500">✅ All Done!</p>
              <p className="text-sm text-muted-foreground">
                Visit <a href="/" className="underline hover:text-primary">your homepage</a> to see your hosts and videos
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
// Auto-exports as default
