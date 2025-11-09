import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { User, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

interface GuestCardProps {
  id: number;
  slug: string;
  name: string;
  photo: string | null;
  bio?: string | null;
  instrument?: string | null;
  episodeCount?: number;
  links?: {
    drumeo?: string;
    youtube?: string;
    tiktok?: string;
    instagram?: string;
    website?: string;
  };
}

export function GuestCard({
  id,
  slug,
  name,
  photo,
  bio,
  instrument,
  episodeCount = 0,
  links = {},
}: GuestCardProps) {
  return (
    <Card
      className="overflow-hidden hover-elevate transition-all duration-300"
      data-testid={`card-guest-${id}`}
    >
      <div className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <Avatar className="h-16 w-16 border-2 border-primary/20">
            <AvatarImage src={photo || undefined} alt={name} />
            <AvatarFallback className="text-lg bg-primary/10">
              <User className="h-8 w-8" />
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <Link href={`/guests/${slug}`}>
              <h3
                className="font-semibold text-lg hover:text-primary transition-colors cursor-pointer line-clamp-1"
                data-testid={`text-name-${id}`}
              >
                {name}
              </h3>
            </Link>
            
            <div className="flex items-center gap-2 flex-wrap mt-1">
              {instrument && (
                <Badge variant="secondary" className="text-xs" data-testid={`badge-instrument-${id}`}>
                  {instrument}
                </Badge>
              )}
              {episodeCount > 0 && (
                <span className="text-xs text-muted-foreground" data-testid={`text-episodes-${id}`}>
                  {episodeCount} {episodeCount === 1 ? "episode" : "episodes"}
                </span>
              )}
            </div>
          </div>
        </div>

        {bio && (
          <p className="text-sm text-muted-foreground line-clamp-3 mb-4" data-testid={`text-bio-${id}`}>
            {bio}
          </p>
        )}

        {Object.keys(links).length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            {links.drumeo && (
              <a href={links.drumeo} target="_blank" rel="noopener noreferrer">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  data-testid={`link-drumeo-${id}`}
                >
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Drumeo
                </Button>
              </a>
            )}
            {links.website && (
              <a href={links.website} target="_blank" rel="noopener noreferrer">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  data-testid={`link-website-${id}`}
                >
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Website
                </Button>
              </a>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
