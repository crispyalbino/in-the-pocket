import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageMeta } from "@/components/PageMeta";
import { ExternalLink, User, MessageCircle, Video } from "lucide-react";
import { SiYoutube, SiTiktok, SiInstagram } from "react-icons/si";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { getEndorsementUrl } from "@/lib/endorsements";

export default function Hosts() {
  const { data: hosts, isLoading } = useQuery<any[]>({
    queryKey: ["/api/people?role=HOST"],
  });

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Meet Your Hosts - In The Pocket"
        description="Meet the powerhouse trio: Dorothea Taylor, Jaime Gehly, and Darren Cohen. Professional drummers, educators, and creators bringing you the best drumming content every week."
        keywords="drumming hosts, professional drummers, drum educators, Dorothea Taylor, Jaime Gehly, Darren Cohen"
      />
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
              Meet Your Hosts
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Meet the powerhouse team behind <em>In The Pocket</em> — a trio of drummers, educators, and creators whose experience spans stages, studios, and screens worldwide.
            </p>
          </div>
        </section>

        {/* Hosts */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 gap-12 max-w-4xl mx-auto">
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="p-8 animate-pulse">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="flex justify-center md:justify-start">
                        <div className="h-48 w-48 bg-muted rounded-full" />
                      </div>
                      <div className="md:col-span-2 space-y-4">
                        <div className="h-8 bg-muted rounded w-1/2" />
                        <div className="h-4 bg-muted rounded" />
                        <div className="h-4 bg-muted rounded w-5/6" />
                      </div>
                    </div>
                  </Card>
                ))
              ) : hosts && hosts.length > 0 ? (
                hosts.map((host) => (
                <Card
                  key={host.id}
                  className="overflow-hidden"
                  data-testid={`card-host-${host.id}`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 md:p-8">
                    {/* Photo */}
                    <div className="flex justify-center md:justify-start">
                      <Avatar className="h-48 w-48 border-4 border-primary/20">
                        <AvatarImage 
                          src={host.photo} 
                          alt={host.name} 
                          className={`object-cover ${host.name === 'Darren Cohen' ? 'object-top scale-110' : 'object-center'}`}
                        />
                        <AvatarFallback className="text-4xl bg-primary/10">
                          <User className="h-24 w-24" />
                        </AvatarFallback>
                      </Avatar>
                    </div>

                    {/* Info */}
                    <div className="md:col-span-2">
                      <h2 className="font-display text-3xl md:text-4xl tracking-tight mb-2">
                        {host.name}
                      </h2>

                      <p className="text-muted-foreground mb-6">{host.bio}</p>

                      {/* Endorsements */}
                      {host.endorsements && host.endorsements.length > 0 && (
                        <div className="mb-6">
                          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                            Endorsements
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {host.endorsements.map((endorsement: string, i: number) => {
                              const url = getEndorsementUrl(endorsement);
                              const badge = (
                                <Badge 
                                  key={i} 
                                  variant="secondary"
                                  className={url ? "hover-elevate cursor-pointer" : ""}
                                  data-testid={`badge-endorsement-${i}`}
                                >
                                  {endorsement}
                                </Badge>
                              );
                              
                              return url ? (
                                <a
                                  key={i}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-testid={`link-endorsement-${i}`}
                                >
                                  {badge}
                                </a>
                              ) : (
                                badge
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Links */}
                      <div className="flex flex-wrap gap-3">
                        {host.links?.drumeo && (
                          <a
                            href={host.links.drumeo}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button
                              variant="default"
                              size="sm"
                              data-testid={`link-drumeo-${host.id}`}
                            >
                              <ExternalLink className="h-4 w-4 mr-2" />
                              Drumeo Profile
                            </Button>
                          </a>
                        )}
                        {host.links?.website && (
                          <a
                            href={host.links.website}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              data-testid={`link-website-${host.id}`}
                            >
                              <ExternalLink className="h-4 w-4 mr-2" />
                              DrummersDiary.com
                            </Button>
                          </a>
                        )}
                        {host.links?.discord && (
                          <a
                            href={host.links.discord}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              data-testid={`link-discord-${host.id}`}
                            >
                              <MessageCircle className="h-4 w-4 mr-2" />
                              Discord
                            </Button>
                          </a>
                        )}
                        {host.links?.instagram && (
                          <a
                            href={host.links.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              data-testid={`link-instagram-${host.id}`}
                            >
                              <SiInstagram className="h-4 w-4 mr-2" />
                              Instagram
                            </Button>
                          </a>
                        )}
                        {host.links?.tiktok && (
                          <a
                            href={host.links.tiktok}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              data-testid={`link-tiktok-${host.id}`}
                            >
                              <SiTiktok className="h-4 w-4 mr-2" />
                              TikTok
                            </Button>
                          </a>
                        )}
                        {host.links?.youtube && (
                          <a
                            href={host.links.youtube}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              data-testid={`link-youtube-${host.id}`}
                            >
                              <SiYoutube className="h-4 w-4 mr-2" />
                              YouTube
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            ) : (
              <Card className="p-8">
                <div className="text-center text-muted-foreground">
                  No hosts found.
                </div>
              </Card>
            )}
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
// Auto-exports as default
