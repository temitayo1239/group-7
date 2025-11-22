import { useState, useEffect } from 'react';
import { AllocationPolicy, Process, ComparisonData } from '@/types/memory';
import { MemoryAllocator } from '@/utils/memoryAllocator';
import { MemoryVisualizer } from '@/components/MemoryVisualizer';
import { StatsPanel } from '@/components/StatsPanel';
import { ProcessForm } from '@/components/ProcessForm';
import { ProcessList } from '@/components/ProcessList';
import { ComparisonView } from '@/components/ComparisonView';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Play, RotateCcw, GitCompare, Cpu } from 'lucide-react';

const POLICIES: { value: AllocationPolicy; label: string }[] = [
  { value: 'first-fit', label: 'First Fit' },
  { value: 'best-fit', label: 'Best Fit' },
  { value: 'worst-fit', label: 'Worst Fit' },
  { value: 'next-fit', label: 'Next Fit' },
];

const Index = () => {
  const [totalMemory, setTotalMemory] = useState(1000);
  const [policy, setPolicy] = useState<AllocationPolicy>('first-fit');
  const [allocator, setAllocator] = useState<MemoryAllocator>(new MemoryAllocator(1000));
  const [processes, setProcesses] = useState<Process[]>([]);
  const [allocatedProcessIds, setAllocatedProcessIds] = useState<Set<string>>(new Set());
  const [comparisonMode, setComparisonMode] = useState(false);
  const [comparisons, setComparisons] = useState<ComparisonData[]>([]);
  const [stepByStep, setStepByStep] = useState(false);

  // Save to localStorage
  useEffect(() => {
    const state = {
      totalMemory,
      policy,
      processes,
      allocatedProcessIds: Array.from(allocatedProcessIds),
    };
    localStorage.setItem('memorySimulator', JSON.stringify(state));
  }, [totalMemory, policy, processes, allocatedProcessIds]);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('memorySimulator');
    if (saved) {
      try {
        const state = JSON.parse(saved);
        if (state.totalMemory) setTotalMemory(state.totalMemory);
        if (state.policy) setPolicy(state.policy);
        if (state.processes) setProcesses(state.processes);
        if (state.allocatedProcessIds) {
          setAllocatedProcessIds(new Set(state.allocatedProcessIds));
        }
      } catch (e) {
        console.error('Failed to load saved state:', e);
      }
    }
  }, []);

  const handleMemorySizeChange = (value: string) => {
    const size = parseInt(value);
    if (size > 0 && size <= 10000) {
      setTotalMemory(size);
      setAllocator(new MemoryAllocator(size));
      setAllocatedProcessIds(new Set());
      toast.success(`Memory size set to ${size} KB`);
    }
  };

  const handleAddProcess = (processData: Omit<Process, 'id'>) => {
    const newProcess: Process = {
      ...processData,
      id: `P${Date.now()}`,
    };
    setProcesses([...processes, newProcess]);
    toast.success(`Added ${newProcess.name}`);
  };

  const handleRemoveProcess = (id: string) => {
    const process = processes.find(p => p.id === id);
    if (allocatedProcessIds.has(id)) {
      allocator.deallocate(id);
      setAllocatedProcessIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
    setProcesses(processes.filter(p => p.id !== id));
    setAllocator(new MemoryAllocator(allocator.getStats().totalMemory));
    toast.info(`Removed ${process?.name || 'process'}`);
  };

  const handleAllocateProcess = (id: string) => {
    const process = processes.find(p => p.id === id);
    if (!process) return;

    const result = allocator.allocate(process, policy);
    
    if (result.success) {
      setAllocatedProcessIds(prev => new Set(prev).add(id));
      toast.success(result.message);
    } else {
      toast.error(result.message);
    }
    
    setAllocator(allocator.clone()); // Force re-render
  };

  const handleAllocateAll = () => {
    const unallocated = processes.filter(p => !allocatedProcessIds.has(p.id));
    
    if (unallocated.length === 0) {
      toast.info('All processes are already allocated');
      return;
    }

    let successCount = 0;
    let failCount = 0;

    unallocated.forEach(process => {
      const result = allocator.allocate(process, policy);
      if (result.success) {
        setAllocatedProcessIds(prev => new Set(prev).add(process.id));
        successCount++;
      } else {
        failCount++;
      }
    });

    setAllocator(allocator.clone());
    
    if (successCount > 0) {
      toast.success(`Allocated ${successCount} process(es)`);
    }
    if (failCount > 0) {
      toast.error(`Failed to allocate ${failCount} process(es)`);
    }
  };

  const handleReset = () => {
    setAllocator(new MemoryAllocator(totalMemory));
    setAllocatedProcessIds(new Set());
    setProcesses([]);
    setComparisons([]);
    toast.info('Simulation reset');
  };

  const handleCompare = () => {
    const unallocated = processes.filter(p => !allocatedProcessIds.has(p.id));
    
    if (unallocated.length === 0 && processes.length === 0) {
      toast.error('Add some processes first');
      return;
    }

    const newComparisons: ComparisonData[] = POLICIES.map(({ value }) => {
      const tempAllocator = new MemoryAllocator(totalMemory);
      
      processes.forEach(process => {
        tempAllocator.allocate(process, value);
      });

      return {
        policy: value,
        stats: tempAllocator.getStats(),
        blocks: tempAllocator.getBlocks(),
      };
    });

    setComparisons(newComparisons);
    setComparisonMode(true);
    toast.success('Comparison complete!');
  };

  const stats = allocator.getStats();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <Cpu className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  GROUP 7 Memory Simulator
                </h1>
                <p className="text-sm text-muted-foreground">
                  Visualize memory allocation policies
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Configuration Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="stat-card">
            <Label htmlFor="memory-size" className="text-sm font-semibold mb-2 block">
              Total Memory Size (KB)
            </Label>
            <Input
              id="memory-size"
              type="number"
              min="100"
              max="10000"
              value={totalMemory}
              onChange={(e) => handleMemorySizeChange(e.target.value)}
              className="font-mono"
            />
          </div>

          <div className="stat-card">
            <Label htmlFor="policy" className="text-sm font-semibold mb-2 block">
              Allocation Policy
            </Label>
            <Select value={policy} onValueChange={(value) => setPolicy(value as AllocationPolicy)}>
              <SelectTrigger id="policy">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {POLICIES.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="stat-card">
            <Label className="text-sm font-semibold mb-2 block">Mode</Label>
            <div className="flex items-center gap-3">
              <Switch
                id="step-mode"
                checked={stepByStep}
                onCheckedChange={setStepByStep}
              />
              <Label htmlFor="step-mode" className="text-sm cursor-pointer">
                Step-by-step mode
              </Label>
            </div>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleAllocateAll} disabled={stepByStep}>
            <Play className="h-4 w-4 mr-2" />
            Allocate All
          </Button>
          
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
          
          <Button variant="outline" onClick={handleCompare}>
            <GitCompare className="h-4 w-4 mr-2" />
            Compare Policies
          </Button>
        </div>

        {/* Main Visualization */}
        {!comparisonMode ? (
          <>
            <div className="stat-card">
              <h2 className="text-lg font-bold mb-4 text-foreground">Memory Visualization</h2>
              <MemoryVisualizer
                blocks={allocator.getBlocks()}
                totalMemory={totalMemory}
              />
            </div>

            {/* Statistics */}
            <StatsPanel stats={stats} />

            <Separator />

            {/* Process Management */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <ProcessForm onAddProcess={handleAddProcess} />
              
              <div className="lg:col-span-2">
                <ProcessList
                  processes={processes}
                  allocatedProcessIds={allocatedProcessIds}
                  onRemoveProcess={handleRemoveProcess}
                  onAllocateProcess={handleAllocateProcess}
                />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Comparison Results</h2>
              <Button variant="outline" onClick={() => setComparisonMode(false)}>
                Back to Simulation
              </Button>
            </div>
            
            <ComparisonView comparisons={comparisons} />
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12 py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Memory Allocation Simulator • Computer Science Education Tool</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
