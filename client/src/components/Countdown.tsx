import { useEffect, useState } from "react";

interface CountdownProps {
  targetDate: Date;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

function calculateTimeRemaining(targetDate: Date): TimeRemaining {
  const now = new Date();
  const total = targetDate.getTime() - now.getTime();

  if (total <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0 };
  }

  const seconds = Math.floor((total / 1000) % 60);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const days = Math.floor(total / (1000 * 60 * 60 * 24));

  return { days, hours, minutes, seconds, total };
}

export function Countdown({ targetDate }: CountdownProps) {
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining>(
    calculateTimeRemaining(targetDate)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRemaining(calculateTimeRemaining(targetDate));
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  if (timeRemaining.total <= 0) {
    return (
      <div className="text-center" data-testid="countdown-live-now">
        <p className="text-2xl font-bold text-primary animate-pulse">
          🔴 LIVE NOW!
        </p>
      </div>
    );
  }

  const { days, hours, minutes, seconds } = timeRemaining;

  return (
    <div className="flex justify-center gap-4" data-testid="countdown-timer">
      {days > 0 && (
        <div className="flex flex-col items-center">
          <div className="bg-card border rounded-lg p-4 min-w-[80px]">
            <span className="text-4xl font-display font-bold" data-testid="countdown-days">
              {days}
            </span>
          </div>
          <span className="text-sm text-muted-foreground mt-2">
            {days === 1 ? "Day" : "Days"}
          </span>
        </div>
      )}
      <div className="flex flex-col items-center">
        <div className="bg-card border rounded-lg p-4 min-w-[80px]">
          <span className="text-4xl font-display font-bold" data-testid="countdown-hours">
            {hours.toString().padStart(2, "0")}
          </span>
        </div>
        <span className="text-sm text-muted-foreground mt-2">Hours</span>
      </div>
      <div className="flex flex-col items-center">
        <div className="bg-card border rounded-lg p-4 min-w-[80px]">
          <span className="text-4xl font-display font-bold" data-testid="countdown-minutes">
            {minutes.toString().padStart(2, "0")}
          </span>
        </div>
        <span className="text-sm text-muted-foreground mt-2">Minutes</span>
      </div>
      <div className="flex flex-col items-center">
        <div className="bg-card border rounded-lg p-4 min-w-[80px]">
          <span className="text-4xl font-display font-bold" data-testid="countdown-seconds">
            {seconds.toString().padStart(2, "0")}
          </span>
        </div>
        <span className="text-sm text-muted-foreground mt-2">Seconds</span>
      </div>
    </div>
  );
}
