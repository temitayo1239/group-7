export type AllocationPolicy = 'first-fit' | 'best-fit' | 'worst-fit' | 'next-fit';

export interface Process {
  id: string;
  name: string;
  size: number;
  color: string;
}

export interface MemoryBlock {
  id: string;
  start: number;
  size: number;
  processId: string | null;
  processName?: string;
  isFree: boolean;
  color?: string;
}

export interface AllocationResult {
  success: boolean;
  message: string;
  block?: MemoryBlock;
  internalFragmentation?: number;
}

export interface SimulationStats {
  totalMemory: number;
  usedMemory: number;
  freeMemory: number;
  internalFragmentation: number;
  externalFragmentation: number;
  allocationSuccessRate: number;
  utilization: number;
  numberOfHoles: number;
  largestHole: number;
}

export interface ComparisonData {
  policy: AllocationPolicy;
  stats: SimulationStats;
  blocks: MemoryBlock[];
}
