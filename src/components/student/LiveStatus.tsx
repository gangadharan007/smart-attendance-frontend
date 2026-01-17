import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type StatusType = 'waiting' | 'active' | 'recorded';

interface LiveStatusProps {
  status: StatusType;
  className?: string;
}

const statusConfig: Record<StatusType, { 
  label: string; 
  emoji: string; 
  bgClass: string;
  description: string;
}> = {
  waiting: { 
    label: 'Waiting', 
    emoji: '🔴', 
    bgClass: 'from-red-500/20 to-red-600/10 border-red-500/30',
    description: 'Your turn is coming up'
  },
  active: { 
    label: 'Active Session', 
    emoji: '🟡', 
    bgClass: 'from-yellow-500/20 to-orange-500/10 border-yellow-500/30',
    description: 'Please look at the camera'
  },
  recorded: { 
    label: 'Recorded!', 
    emoji: '🟢', 
    bgClass: 'from-green-500/20 to-emerald-500/10 border-green-500/30',
    description: 'Your attendance has been marked'
  },
};

export function LiveStatus({ status, className }: LiveStatusProps) {
  const [pulse, setPulse] = useState(false);
  const config = statusConfig[status];

  useEffect(() => {
    if (status === 'recorded') {
      setPulse(true);
      const timer = setTimeout(() => setPulse(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  return (
    <div 
      className={cn(
        "relative p-6 rounded-2xl border-2 bg-gradient-to-br transition-all duration-500",
        config.bgClass,
        pulse && "animate-scale-in",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className={cn("text-2xl", status !== 'waiting' && "animate-pulse-soft")}>
              {config.emoji}
            </span>
            <h3 className="text-lg font-bold">{config.label}</h3>
          </div>
          <p className="text-sm text-muted-foreground">{config.description}</p>
        </div>
        
        {status === 'recorded' && (
          <div className="flex items-center justify-center h-12 w-12 rounded-full bg-success/20">
            <svg 
              className="h-6 w-6 text-success animate-scale-in" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={3} 
                d="M5 13l4 4L19 7" 
              />
            </svg>
          </div>
        )}
      </div>

      {/* Animated background effect */}
      {status === 'active' && (
        <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse" />
        </div>
      )}
    </div>
  );
}
