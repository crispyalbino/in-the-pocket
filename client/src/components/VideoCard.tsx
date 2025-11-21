import { Play, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { useState } from "react";

interface VideoCardProps {
  id?: number;
  slug?: string;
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
  platform?: string;
  href: string;
  featured?: boolean;
  "data-testid"?: string;
}

export function VideoCard({
  id,
  slug,
  title,
  thumbnail,
  thumbnails,
  thumbnailStatus,
  duration,
  publishedAt,
  platform = "youtube",
  href,
  featured = false,
}: VideoCardProps) {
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

  const isExternalUrl = href.startsWith('http://') || href.startsWith('https://');
  
  const cardContent = (
    <Card
      className="group cursor-pointer overflow-hidden hover-elevate transition-all duration-300"
      data-testid={`card-video-${id}`}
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
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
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

          {featured && (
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
          <h3
            className="font-semibold text-lg line-clamp-2 mb-2 group-hover:text-primary transition-colors"
            data-testid={`text-title-${id}`}
          >
            {title}
          </h3>
          <p className="text-sm text-muted-foreground" data-testid={`text-date-${id}`}>
            {formatDate(publishedAt)}
          </p>
        </div>
      </Card>
  );

  if (isExternalUrl) {
    return (
      <a 
        href={href} 
        target="_blank" 
        rel="noopener noreferrer"
        className="block"
      >
        {cardContent}
      </a>
    );
  }

  return (
    <Link href={href}>
      {cardContent}
    </Link>
  );
}
