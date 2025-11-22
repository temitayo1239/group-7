import { MemoryBlock } from '@/types/memory';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface MemoryVisualizerProps {
  blocks: MemoryBlock[];
  totalMemory: number;
  title?: string;
}

export const MemoryVisualizer = ({ blocks, totalMemory, title }: MemoryVisualizerProps) => {
  const getBlockColor = (block: MemoryBlock): string => {
    if (block.isFree) {
      return 'bg-memory-free border-border';
    }
    return block.color || 'bg-memory-allocated';
  };

  const getBlockWidth = (size: number): string => {
    return `${(size / totalMemory) * 100}%`;
  };

  return (
    <div className="w-full">
      {title && (
        <h3 className="text-sm font-semibold mb-3 text-foreground">{title}</h3>
      )}
      
      <TooltipProvider>
        <div className="relative">
          {/* Memory scale */}
          <div className="flex justify-between text-xs text-muted-foreground mb-1 font-mono">
            <span>0 KB</span>
            <span>{totalMemory} KB</span>
          </div>

          {/* Memory blocks */}
          <div className="flex w-full h-20 border-2 border-border rounded-lg overflow-hidden bg-card shadow-sm">
            {blocks.map((block) => (
              <Tooltip key={block.id} delayDuration={100}>
                <TooltipTrigger asChild>
                  <div
                    className={`
                      memory-block-transition
                      h-full border-r border-border/50 last:border-r-0
                      ${getBlockColor(block)}
                      hover:brightness-110 cursor-pointer
                      flex items-center justify-center
                      relative
                    `}
                    style={{ width: getBlockWidth(block.size) }}
                  >
                    {/* Process label if allocated */}
                    {!block.isFree && block.processName && block.size > 30 && (
                      <span className="text-xs font-semibold text-white drop-shadow-md truncate px-1">
                        {block.processName}
                      </span>
                    )}
                  </div>
                </TooltipTrigger>
                <TooltipContent className="bg-popover border-border">
                  <div className="text-xs space-y-1">
                    <div className="font-semibold">
                      {block.isFree ? 'Free Block' : block.processName}
                    </div>
                    <div className="font-mono text-muted-foreground">
                      Start: {block.start} KB
                    </div>
                    <div className="font-mono text-muted-foreground">
                      Size: {block.size} KB
                    </div>
                    {!block.isFree && (
                      <div className="font-mono text-muted-foreground">
                        End: {block.start + block.size} KB
                      </div>
                    )}
                  </div>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-3 text-xs">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-memory-free border border-border"></div>
              <span className="text-muted-foreground">Free</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-memory-allocated"></div>
              <span className="text-muted-foreground">Allocated</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded bg-memory-fragment"></div>
              <span className="text-muted-foreground">Fragmented</span>
            </div>
          </div>
        </div>
      </TooltipProvider>
    </div>
  );
};
