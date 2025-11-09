import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, User } from "lucide-react";
import { SiYoutube, SiTiktok } from "react-icons/si";
import dorotheaImage from "@assets/generated_images/Female_host_portrait_Dorothea_bf0f1c68.png";
import jaimeImage from "@assets/generated_images/Male_host_portrait_Jaime_4be19cdd.png";
import darrenImage from "@assets/generated_images/Male_host_portrait_Darren_c9321344.png";

export default function Hosts() {
  const hosts = [
    {
      id: 1,
      name: "Dorothea Taylor",
      photo: dorotheaImage,
      bio: "Award-winning drummer and educator with a passion for innovative techniques. Featured instructor on Drumeo, Dorothea brings decades of experience and infectious energy to every show.",
      endorsements: ["Pearl Drums", "Zildjian Cymbals", "Vic Firth Sticks"],
      links: {
        drumeo: "https://drumeo.com/instructors/dorothea-taylor",
        youtube: "https://youtube.com/@dorotheadrums",
        tiktok: "https://tiktok.com/@dorotheadrums",
      },
    },
    {
      id: 2,
      name: "Jaime Gehly",
      photo: jaimeImage,
      bio: "Creator of Drummer's Diary and master storyteller. Jaime combines technical expertise with a unique ability to capture the human side of drumming, making every episode memorable.",
      endorsements: ["DW Drums", "Sabian", "Promark"],
      links: {
        website: "https://drummersdiary.com",
        youtube: "https://youtube.com/@drummersdiary",
        tiktok: "https://tiktok.com/@drummersdiary",
      },
    },
    {
      id: 3,
      name: "Darren Cohen",
      photo: darrenImage,
      bio: "Seasoned performer and industry veteran. Darren's diverse background spans studio sessions, live tours, and music education, bringing invaluable perspective to every conversation.",
      endorsements: ["Yamaha Drums", "Meinl Cymbals", "Ahead Sticks"],
      links: {
        youtube: "https://youtube.com/@darrendrums",
      },
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="pt-16">
        {/* Header */}
        <section className="bg-gradient-to-b from-card to-background py-16 border-b border-border">
          <div className="container mx-auto px-4">
            <h1 className="font-display text-5xl md:text-7xl tracking-tight mb-4">
              Meet Your Hosts
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              The talented drummers behind In The Pocket. Each bringing their unique perspective,
              expertise, and passion for drumming to create unforgettable conversations.
            </p>
          </div>
        </section>

        {/* Hosts */}
        <section className="py-12">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 gap-12 max-w-4xl mx-auto">
              {hosts.map((host) => (
                <Card
                  key={host.id}
                  className="overflow-hidden"
                  data-testid={`card-host-${host.id}`}
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 md:p-8">
                    {/* Photo */}
                    <div className="flex justify-center md:justify-start">
                      <Avatar className="h-48 w-48 border-4 border-primary/20">
                        <AvatarImage src={host.photo} alt={host.name} />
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
                      {host.endorsements.length > 0 && (
                        <div className="mb-6">
                          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                            Endorsements
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {host.endorsements.map((endorsement, i) => (
                              <Badge key={i} variant="secondary">
                                {endorsement}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Links */}
                      <div className="flex flex-wrap gap-3">
                        {host.links.drumeo && (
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
                        {host.links.website && (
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
                              Website
                            </Button>
                          </a>
                        )}
                        {host.links.youtube && (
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
                        {host.links.tiktok && (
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
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
}
