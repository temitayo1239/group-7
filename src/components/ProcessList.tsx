import { Process } from '@/types/memory';
import { Button } from '@/components/ui/button';
import { Trash2, PlayCircle } from 'lucide-react';

interface ProcessListProps {
  processes: Process[];
  allocatedProcessIds: Set<string>;
  onRemoveProcess: (id: string) => void;
  onAllocateProcess: (id: string) => void;
}

export const ProcessList = ({ 
  processes, 
  allocatedProcessIds,
  onRemoveProcess,
  onAllocateProcess 
}: ProcessListProps) => {
  if (processes.length === 0) {
    return (
      <div className="stat-card text-center py-6">
        <p className="text-sm text-muted-foreground">No processes yet. Add one to get started.</p>
      </div>
    );
  }

  return (
    <div className="stat-card">
      <h3 className="text-sm font-semibold mb-3 text-foreground">Process Queue</h3>
      
      <div className="space-y-2">
        {processes.map((process) => {
          const isAllocated = allocatedProcessIds.has(process.id);
          
          return (
            <div
              key={process.id}
              className="flex items-center justify-between p-2 rounded-md bg-secondary border border-border"
            >
              <div className="flex items-center gap-2 flex-1">
                <div className={`w-3 h-3 rounded ${process.color}`}></div>
                <div>
                  <div className="text-sm font-semibold">{process.name}</div>
                  <div className="text-xs text-muted-foreground font-mono">
                    {process.size} KB
                  </div>
                </div>
              </div>

              <div className="flex gap-1">
                {!isAllocated && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2"
                    onClick={() => onAllocateProcess(process.id)}
                  >
                    <PlayCircle className="h-3 w-3" />
                  </Button>
                )}
                
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-destructive hover:text-destructive"
                  onClick={() => onRemoveProcess(process.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>

              {isAllocated && (
                <div className="text-xs text-success font-semibold ml-2">
                  Allocated
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
