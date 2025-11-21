import { Play, Clock, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Link } from "wouter";
import { useState } from "react";

interface Guest {
  id: number;
  name: string;
  photo: string | null;
}

interface EpisodeCardProps {
  id: number;
  slug: string;
  title: string;
  thumbnail: string | null;
  thumbnails?: {
    primary: string;
    fallback: string;
    poster?: string;
  };
  thumbnailStatus?: string;
  duration?: number;
  publishedAt: Date;
  guests: Guest[];
  season?: number;
  episodeNumber?: number;
  isFeatured?: boolean;
}

export function EpisodeCard({
  id,
  slug,
  title,
  thumbnail,
  thumbnails,
  thumbnailStatus,
  duration,
  publishedAt,
  guests,
  season,
  episodeNumber,
  isFeatured = false,
}: EpisodeCardProps) {
  // Use new thumbnails structure if available, otherwise fallback to old thumbnail
  const initialSrc = thumbnails?.primary || thumbnail;
  const [imgSrc, setImgSrc] = useState(initialSrc);
  const [imgFailed, setImgFailed] = useState(false);
  const [attemptedFallback, setAttemptedFallback] = useState(false);

  const handleImageError = () => {
    // If we have the new thumbnails structure, use it for fallback
    if (thumbnails && !attemptedFallback) {
      setAttemptedFallback(true);
      setImgSrc(thumbnails.fallback);
    } else if (imgSrc && imgSrc.includes('maxresdefault.jpg') && !attemptedFallback) {
      // Legacy fallback for old data
      setAttemptedFallback(true);
      setImgSrc(imgSrc.replace('maxresdefault.jpg', 'hqdefault.jpg'));
    } else {
      // If all fallbacks fail, hide the image
      setImgFailed(true);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <Link href={`/episodes/${slug}`}>
      <Card
        className="group cursor-pointer overflow-hidden hover-elevate transition-all duration-300"
        data-testid={`card-episode-${id}`}
      >
        <div className="relative aspect-video bg-muted overflow-hidden">
          {thumbnail && !imgFailed ? (
            <img
              src={imgSrc || thumbnail}
              alt={title}
              width="1280"
              height="720"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={handleImageError}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
              <Play className="h-16 w-16 text-primary/40" />
            </div>
          )}
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="bg-primary rounded-full p-4">
              <Play className="h-8 w-8 text-primary-foreground fill-current" />
            </div>
          </div>

          {duration && (
            <Badge
              variant="secondary"
              className="absolute bottom-2 right-2 bg-black/80 text-white border-none"
              data-testid={`badge-duration-${id}`}
            >
              <Clock className="h-3 w-3 mr-1" />
              {formatDuration(duration)}
            </Badge>
          )}

          {isFeatured && (
            <Badge
              variant="default"
              className="absolute top-2 left-2"
              data-testid={`badge-featured-${id}`}
            >
              Featured
            </Badge>
          )}
        </div>

        <div className="p-4">
          {season && episodeNumber && (
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wide mb-1">
              Season {season} • Episode {episodeNumber}
            </p>
          )}
          
          <h3
            className="font-semibold text-lg line-clamp-2 mb-2 group-hover:text-primary transition-colors"
            data-testid={`text-title-${id}`}
          >
            {title}
          </h3>

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground" data-testid={`text-date-${id}`}>
              {formatDate(publishedAt)}
            </p>

            {guests.length > 0 && (
              <div className="flex items-center gap-1" data-testid={`list-guests-${id}`}>
                {guests.slice(0, 3).map((guest) => (
                  <Avatar key={guest.id} className="h-6 w-6 border border-border">
                    <AvatarImage src={guest.photo || undefined} alt={guest.name} loading="lazy" decoding="async" />
                    <AvatarFallback className="text-xs">
                      <User className="h-3 w-3" />
                    </AvatarFallback>
                  </Avatar>
                ))}
                {guests.length > 3 && (
                  <span className="text-xs text-muted-foreground ml-1">
                    +{guests.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}
