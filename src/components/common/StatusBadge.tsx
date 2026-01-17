import { Badge } from '@/components/ui/badge';
import { Circle } from 'lucide-react';

type StatusType = 'waiting' | 'active' | 'recorded' | 'confirmed' | 'disputed';

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const statusConfig: Record<StatusType, { label: string; variant: 'waiting' | 'active' | 'recorded' | 'confirmed' | 'destructive'; emoji: string }> = {
  waiting: { label: 'Waiting', variant: 'waiting', emoji: '🔴' },
  active: { label: 'Active', variant: 'active', emoji: '🟡' },
  recorded: { label: 'Recorded!', variant: 'recorded', emoji: '🟢' },
  confirmed: { label: 'Confirmed', variant: 'confirmed', emoji: '✓' },
  disputed: { label: 'Disputed', variant: 'destructive', emoji: '!' },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={className}>
      <span className="mr-1">{config.emoji}</span>
      {config.label}
    </Badge>
  );
}

export function LiveStatusIndicator({ status }: { status: StatusType }) {
  const config = statusConfig[status];
  
  return (
    <div className="flex items-center gap-2">
      <Circle 
        className={`h-3 w-3 fill-current ${
          status === 'waiting' ? 'text-destructive' :
          status === 'active' ? 'text-warning' :
          status === 'recorded' || status === 'confirmed' ? 'text-success' :
          'text-destructive'
        } ${status !== 'confirmed' ? 'animate-pulse-soft' : ''}`}
      />
      <span className="text-sm font-medium">{config.label}</span>
    </div>
  );
}
