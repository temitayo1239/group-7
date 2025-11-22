import { ComparisonData } from '@/types/memory';
import { MemoryVisualizer } from './MemoryVisualizer';
import { Card } from '@/components/ui/card';

interface ComparisonViewProps {
  comparisons: ComparisonData[];
}

const POLICY_LABELS: Record<string, string> = {
  'first-fit': 'First Fit',
  'best-fit': 'Best Fit',
  'worst-fit': 'Worst Fit',
  'next-fit': 'Next Fit',
};

export const ComparisonView = ({ comparisons }: ComparisonViewProps) => {
  if (comparisons.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-foreground">Policy Comparison</h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {comparisons.map((comparison) => (
          <Card key={comparison.policy} className="p-4 space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-1">
                {POLICY_LABELS[comparison.policy]}
              </h3>
              <div className="text-xs text-muted-foreground">
                Allocation Policy Analysis
              </div>
            </div>

            <MemoryVisualizer
              blocks={comparison.blocks}
              totalMemory={comparison.stats.totalMemory}
            />

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">Utilization</div>
                <div className="text-lg font-bold font-mono text-primary">
                  {comparison.stats.utilization.toFixed(1)}%
                </div>
              </div>
              
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">Success Rate</div>
                <div className="text-lg font-bold font-mono text-success">
                  {comparison.stats.allocationSuccessRate.toFixed(0)}%
                </div>
              </div>
              
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">Ext. Frag.</div>
                <div className="text-sm font-mono text-accent">
                  {comparison.stats.externalFragmentation} KB
                </div>
              </div>
              
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">Holes</div>
                <div className="text-sm font-mono text-muted-foreground">
                  {comparison.stats.numberOfHoles}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Comparison Table */}
      <Card className="p-4">
        <h3 className="text-sm font-semibold mb-3">Summary Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-2 px-2 font-semibold">Policy</th>
                <th className="text-right py-2 px-2 font-semibold">Utilization</th>
                <th className="text-right py-2 px-2 font-semibold">Success Rate</th>
                <th className="text-right py-2 px-2 font-semibold">Ext. Frag.</th>
                <th className="text-right py-2 px-2 font-semibold">Holes</th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map((comparison) => (
                <tr key={comparison.policy} className="border-b border-border/50 hover:bg-muted/30">
                  <td className="py-2 px-2">{POLICY_LABELS[comparison.policy]}</td>
                  <td className="text-right py-2 px-2 font-mono">
                    {comparison.stats.utilization.toFixed(1)}%
                  </td>
                  <td className="text-right py-2 px-2 font-mono">
                    {comparison.stats.allocationSuccessRate.toFixed(0)}%
                  </td>
                  <td className="text-right py-2 px-2 font-mono">
                    {comparison.stats.externalFragmentation} KB
                  </td>
                  <td className="text-right py-2 px-2 font-mono">
                    {comparison.stats.numberOfHoles}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
