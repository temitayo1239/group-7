import { SimulationStats } from '@/types/memory';
import { Activity, PieChart, AlertTriangle, CheckCircle, Database } from 'lucide-react';

interface StatsPanelProps {
  stats: SimulationStats;
}

export const StatsPanel = ({ stats }: StatsPanelProps) => {
  const statItems = [
    {
      icon: Database,
      label: 'Total Memory',
      value: `${stats.totalMemory} KB`,
      color: 'text-primary',
    },
    {
      icon: Activity,
      label: 'Memory Used',
      value: `${stats.usedMemory} KB`,
      color: 'text-success',
    },
    {
      icon: PieChart,
      label: 'Utilization',
      value: `${stats.utilization.toFixed(1)}%`,
      color: 'text-primary',
    },
    {
      icon: AlertTriangle,
      label: 'External Fragmentation',
      value: `${stats.externalFragmentation} KB`,
      color: 'text-accent',
    },
    {
      icon: CheckCircle,
      label: 'Success Rate',
      value: `${stats.allocationSuccessRate.toFixed(0)}%`,
      color: 'text-success',
    },
    {
      icon: Database,
      label: 'Number of Holes',
      value: stats.numberOfHoles.toString(),
      color: 'text-muted-foreground',
    },
    {
      icon: Database,
      label: 'Largest Hole',
      value: `${stats.largestHole} KB`,
      color: 'text-muted-foreground',
    },
    {
      icon: Activity,
      label: 'Free Memory',
      value: `${stats.freeMemory} KB`,
      color: 'text-muted-foreground',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {statItems.map((item) => {
        const Icon = item.icon;
        return (
          <div key={item.label} className="stat-card">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="text-xs text-muted-foreground mb-1">
                  {item.label}
                </div>
                <div className={`text-lg font-bold font-mono ${item.color}`}>
                  {item.value}
                </div>
              </div>
              <Icon className={`h-4 w-4 ${item.color} opacity-60`} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
