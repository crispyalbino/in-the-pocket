import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";
import { useState } from "react";

interface SponsorCardProps {
  id: number;
  name: string;
  logo: string | null;
  url?: string | null;
  tier: string;
  blurb?: string | null;
}

export function SponsorCard({ id, name, logo, url, tier, blurb }: SponsorCardProps) {
  const [imageError, setImageError] = useState(false);
  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case "title":
        return "bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border-yellow-500/30";
      case "gold":
        return "bg-gradient-to-r from-yellow-400/10 to-yellow-500/10 border-yellow-400/20";
      case "silver":
        return "bg-gradient-to-r from-gray-400/10 to-gray-500/10 border-gray-400/20";
      default:
        return "bg-gradient-to-r from-orange-400/10 to-orange-500/10 border-orange-400/20";
    }
  };

  const getTierBadgeVariant = (tier: string) => {
    return tier.toLowerCase() === "title" ? "default" : "secondary";
  };

  const content = (
    <Card
      className={`overflow-hidden hover-elevate transition-all duration-300 ${getTierColor(tier)}`}
      data-testid={`card-sponsor-${id}`}
    >
      <div className="p-6">
        {url && (
          <div className="flex justify-end mb-2">
            <ExternalLink className="h-4 w-4 text-muted-foreground" />
          </div>
        )}

        <div className="flex items-center justify-center min-h-[100px] mb-4">
          {logo && !imageError ? (
            <img
              src={logo}
              alt={name}
              width="200"
              height="80"
              loading="lazy"
              decoding="async"
              className="max-h-20 max-w-full object-contain"
              data-testid={`img-logo-${id}`}
              onError={() => setImageError(true)}
            />
          ) : (
            <h3 className="font-display text-2xl text-center" data-testid={`text-name-${id}`}>
              {name}
            </h3>
          )}
        </div>

        {blurb && (
          <p className="text-sm text-muted-foreground text-center line-clamp-2" data-testid={`text-blurb-${id}`}>
            {blurb}
          </p>
        )}
      </div>
    </Card>
  );

  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" data-testid={`link-sponsor-${id}`}>
        {content}
      </a>
    );
  }

  return content;
}
