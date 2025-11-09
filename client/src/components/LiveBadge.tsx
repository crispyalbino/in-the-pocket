import { Badge } from "@/components/ui/badge";

interface LiveBadgeProps {
  isLive: boolean;
  viewerCount?: number;
  className?: string;
}

export function LiveBadge({ isLive, viewerCount, className = "" }: LiveBadgeProps) {
  if (!isLive) return null;

  return (
    <div className={`flex items-center gap-2 ${className}`} data-testid="badge-live">
      <Badge variant="destructive" className="animate-pulse">
        <span className="inline-block w-2 h-2 rounded-full bg-white mr-2" />
        LIVE
      </Badge>
      {viewerCount !== undefined && (
        <span className="text-sm text-muted-foreground" data-testid="text-viewer-count">
          {viewerCount.toLocaleString()} watching
        </span>
      )}
    </div>
  );
}
