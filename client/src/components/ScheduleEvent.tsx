import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Calendar, Clock, User } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Guest {
  id: number;
  name: string;
  photo: string | null;
}

interface ScheduleEventProps {
  id: number;
  title: string;
  startAt: Date;
  endAt?: Date | null;
  description?: string | null;
  status: string;
  guests: Guest[];
}

export function ScheduleEvent({
  id,
  title,
  startAt,
  endAt,
  description,
  status,
  guests,
}: ScheduleEventProps) {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status.toUpperCase()) {
      case "CANCELLED":
        return <Badge variant="destructive">Cancelled</Badge>;
      case "COMPLETED":
        return <Badge variant="secondary">Completed</Badge>;
      default:
        return <Badge variant="default">Scheduled</Badge>;
    }
  };

  return (
    <Card className="overflow-hidden hover-elevate" data-testid={`card-event-${id}`}>
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium" data-testid={`text-date-${id}`}>
                {formatDate(startAt)}
              </span>
            </div>
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground" data-testid={`text-time-${id}`}>
                {formatTime(startAt)}
                {endAt && ` - ${formatTime(endAt)}`}
              </span>
            </div>
          </div>
          {getStatusBadge(status)}
        </div>

        <h3 className="font-semibold text-lg mb-2" data-testid={`text-title-${id}`}>
          {title}
        </h3>

        {description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2" data-testid={`text-description-${id}`}>
            {description}
          </p>
        )}

        {guests.length > 0 && (
          <div data-testid={`list-guests-${id}`}>
            <p className="text-xs text-muted-foreground uppercase tracking-wide mb-2">
              Guests
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              {guests.map((guest) => (
                <div key={guest.id} className="flex items-center gap-2">
                  <Avatar className="h-8 w-8 border border-border">
                    <AvatarImage src={guest.photo || undefined} alt={guest.name} />
                    <AvatarFallback className="text-xs">
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-sm">{guest.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
