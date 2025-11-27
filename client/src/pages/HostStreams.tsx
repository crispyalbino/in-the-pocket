import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { PageMeta, createPersonSchema, createBreadcrumbSchema } from "@/components/PageMeta";
import type { Person } from "@shared/schema";

interface HostStreamsProps {
  hostSlug: string;
}

export default function HostStreams({ hostSlug }: HostStreamsProps) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const { data: host, isLoading } = useQuery<Person>({
    queryKey: ['/api/people', hostSlug],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading-streams">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const hostName = host?.name || 'Host';
  const breadcrumbSchema = createBreadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Hosts', path: '/hosts' },
    { name: `${hostName}'s Streams`, path: `/${hostSlug}-streams` },
  ]);

  const personSchema = host ? createPersonSchema({
    name: host.name,
    description: host.bio || `${host.name} is a host on In The Pocket`,
    image: host.photo || undefined,
    url: `https://inthepocketlive.com/hosts`,
  }) : null;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbSchema, ...(personSchema ? [personSchema] : [])],
  };

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title={`${hostName}'s Live Streams`}
        description={`Watch ${hostName}'s live drumming streams on In The Pocket. Catch exclusive live performances, drum tutorials, and behind-the-scenes content.`}
        ogType="website"
        jsonLd={jsonLd}
        keywords={`${hostName}, live streams, drumming, drums, live performance, In The Pocket`}
      />
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-bebas text-foreground mb-4" data-testid="text-page-title">
              {hostName}'s Live Streams
            </h1>
            <p className="text-muted-foreground text-lg">
              This page will display {hostName}'s live streams when they go live.
            </p>
          </div>

          <div className="text-center py-20" data-testid="text-no-streams">
            <p className="text-xl text-muted-foreground mb-4">
              No active streams at the moment
            </p>
            <p className="text-muted-foreground">
              Check back when {hostName} goes live!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
// Auto-exports as default
