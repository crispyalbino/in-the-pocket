import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { extractTikTokVideoId } from "@/lib/tiktok";
import type { Person } from "@shared/schema";

export default function AdminStreams() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const { toast } = useToast();
  const [selectedHost, setSelectedHost] = useState<string>("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoId, setVideoId] = useState("");
  const [title, setTitle] = useState("");

  // Fetch hosts
  const { data: hosts } = useQuery<Person[]>({
    queryKey: ['/api/people?role=host'],
  });

  // Auto-extract video ID from URL
  useEffect(() => {
    if (videoUrl) {
      const extracted = extractTikTokVideoId(videoUrl);
      if (extracted) {
        setVideoId(extracted);
      }
    }
  }, [videoUrl]);

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/host-streams', data);
    },
    onSuccess: () => {
      toast({
        title: "Stream added successfully",
        description: "The stream replay will be available for 30 days",
      });
      // Reset form
      setVideoUrl("");
      setVideoId("");
      setTitle("");
      setSelectedHost("");
      // Invalidate queries for all hosts
      if (hosts && Array.isArray(hosts)) {
        hosts.forEach(host => {
          queryClient.invalidateQueries({ queryKey: ['/api/host-streams', host.id] });
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error adding stream",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedHost || !videoId || !title) {
      toast({
        title: "Missing fields",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    // Note: expiresAt is calculated server-side (30 days from publishedAt)
    createMutation.mutate({
      hostId: parseInt(selectedHost),
      videoUrl: videoUrl || `https://www.tiktok.com/@host/video/${videoId}`,
      videoId,
      title,
      publishedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-16">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-2xl mx-auto">
            <h1 className="text-4xl font-bebas mb-8" data-testid="text-admin-title">
              Add Host Stream Replay
            </h1>

            <Card>
              <CardHeader>
                <CardTitle>TikTok Live Stream Replay</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="host">Host</Label>
                    <Select value={selectedHost} onValueChange={setSelectedHost}>
                      <SelectTrigger id="host" data-testid="select-host">
                        <SelectValue placeholder="Select host" />
                      </SelectTrigger>
                      <SelectContent>
                        {hosts?.map(host => (
                          <SelectItem key={host.id} value={host.id.toString()}>
                            {host.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="url">TikTok Video URL</Label>
                    <Input
                      id="url"
                      type="url"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="https://www.tiktok.com/@username/video/1234567890"
                      data-testid="input-video-url"
                    />
                  </div>

                  <div>
                    <Label htmlFor="videoId">Video ID</Label>
                    <Input
                      id="videoId"
                      value={videoId}
                      onChange={(e) => setVideoId(e.target.value)}
                      placeholder="Auto-extracted or enter manually"
                      data-testid="input-video-id"
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      19-digit number from TikTok URL
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="title">Stream Title</Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Monday Night Jam Session"
                      data-testid="input-title"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={createMutation.isPending}
                    data-testid="button-submit"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    {createMutation.isPending ? "Adding..." : "Add Stream Replay"}
                  </Button>
                </form>

                <div className="mt-6 p-4 bg-muted rounded-md">
                  <p className="text-sm text-muted-foreground">
                    <strong>Note:</strong> Streams will automatically expire 30 days after being added.
                    TikTok keeps live stream replays for 30 days on their servers.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
// Auto-exports as default
