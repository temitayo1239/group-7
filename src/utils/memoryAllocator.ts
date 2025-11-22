import { AllocationPolicy, MemoryBlock, Process, AllocationResult, SimulationStats } from '@/types/memory';

export class MemoryAllocator {
  private totalMemory: number;
  private blocks: MemoryBlock[];
  private nextFitPointer: number = 0;
  private allocationAttempts: number = 0;
  private successfulAllocations: number = 0;

  constructor(totalMemory: number) {
    this.totalMemory = totalMemory;
    this.blocks = [
      {
        id: 'initial',
        start: 0,
        size: totalMemory,
        processId: null,
        isFree: true,
      },
    ];
  }

  allocate(process: Process, policy: AllocationPolicy): AllocationResult {
    this.allocationAttempts++;
    
    const result = this.findSuitableBlock(process, policy);
    
    if (result.success && result.block) {
      this.successfulAllocations++;
    }
    
    return result;
  }

  private findSuitableBlock(process: Process, policy: AllocationPolicy): AllocationResult {
    const freeBlocks = this.blocks.filter(b => b.isFree && b.size >= process.size);

    if (freeBlocks.length === 0) {
      return {
        success: false,
        message: `No suitable block found for ${process.name} (${process.size} KB)`,
      };
    }

    let selectedBlock: MemoryBlock | null = null;

    switch (policy) {
      case 'first-fit':
        selectedBlock = freeBlocks[0];
        break;

      case 'best-fit':
        selectedBlock = freeBlocks.reduce((best, current) => 
          current.size < best.size ? current : best
        );
        break;

      case 'worst-fit':
        selectedBlock = freeBlocks.reduce((worst, current) => 
          current.size > worst.size ? current : worst
        );
        break;

      case 'next-fit':
        // Start from next-fit pointer
        const blocksFromPointer = this.blocks.slice(this.nextFitPointer).filter(b => b.isFree && b.size >= process.size);
        const blocksBeforePointer = this.blocks.slice(0, this.nextFitPointer).filter(b => b.isFree && b.size >= process.size);
        const orderedBlocks = [...blocksFromPointer, ...blocksBeforePointer];
        
        if (orderedBlocks.length > 0) {
          selectedBlock = orderedBlocks[0];
          this.nextFitPointer = this.blocks.indexOf(selectedBlock);
        }
        break;
    }

    if (!selectedBlock) {
      return {
        success: false,
        message: `No suitable block found for ${process.name}`,
      };
    }

    return this.allocateBlock(selectedBlock, process);
  }

  private allocateBlock(block: MemoryBlock, process: Process): AllocationResult {
    const blockIndex = this.blocks.findIndex(b => b.id === block.id);
    
    if (blockIndex === -1) {
      return {
        success: false,
        message: 'Block not found',
      };
    }

    const internalFragmentation = block.size - process.size;

    // Create allocated block
    const allocatedBlock: MemoryBlock = {
      id: process.id,
      start: block.start,
      size: process.size,
      processId: process.id,
      processName: process.name,
      isFree: false,
      color: process.color,
    };

    // Replace the block with the allocated block and remaining free space
    if (internalFragmentation > 0) {
      const remainingBlock: MemoryBlock = {
        id: `free-${Date.now()}`,
        start: block.start + process.size,
        size: internalFragmentation,
        processId: null,
        isFree: true,
      };
      
      this.blocks.splice(blockIndex, 1, allocatedBlock, remainingBlock);
    } else {
      this.blocks[blockIndex] = allocatedBlock;
    }

    return {
      success: true,
      message: `Successfully allocated ${process.name} (${process.size} KB)`,
      block: allocatedBlock,
      internalFragmentation,
    };
  }

  deallocate(processId: string): boolean {
    const blockIndex = this.blocks.findIndex(b => b.processId === processId);
    
    if (blockIndex === -1) {
      return false;
    }

    const block = this.blocks[blockIndex];
    block.isFree = true;
    block.processId = null;
    block.processName = undefined;
    block.color = undefined;
    block.id = `free-${Date.now()}`;

    // Merge adjacent free blocks
    this.mergeAdjacentFreeBlocks();
    
    return true;
  }

  private mergeAdjacentFreeBlocks(): void {
    let i = 0;
    while (i < this.blocks.length - 1) {
      const current = this.blocks[i];
      const next = this.blocks[i + 1];

      if (current.isFree && next.isFree) {
        current.size += next.size;
        this.blocks.splice(i + 1, 1);
      } else {
        i++;
      }
    }
  }

  getBlocks(): MemoryBlock[] {
    return [...this.blocks];
  }

  getStats(): SimulationStats {
    const usedMemory = this.blocks
      .filter(b => !b.isFree)
      .reduce((sum, b) => sum + b.size, 0);

    const freeMemory = this.totalMemory - usedMemory;

    // Calculate external fragmentation (free space that can't be used)
    const freeBlocks = this.blocks.filter(b => b.isFree);
    const largestFreeBlock = freeBlocks.length > 0 
      ? Math.max(...freeBlocks.map(b => b.size)) 
      : 0;
    
    const totalFreeSpace = freeBlocks.reduce((sum, b) => sum + b.size, 0);
    const externalFragmentation = totalFreeSpace - largestFreeBlock;

    // Internal fragmentation is calculated during allocation
    const internalFragmentation = 0; // This would need to be tracked separately

    const utilization = (usedMemory / this.totalMemory) * 100;
    const allocationSuccessRate = this.allocationAttempts > 0
      ? (this.successfulAllocations / this.allocationAttempts) * 100
      : 0;

    return {
      totalMemory: this.totalMemory,
      usedMemory,
      freeMemory,
      internalFragmentation,
      externalFragmentation,
      allocationSuccessRate,
      utilization,
      numberOfHoles: freeBlocks.length,
      largestHole: largestFreeBlock,
    };
  }

  reset(): void {
    this.blocks = [
      {
        id: 'initial',
        start: 0,
        size: this.totalMemory,
        processId: null,
        isFree: true,
      },
    ];
    this.nextFitPointer = 0;
    this.allocationAttempts = 0;
    this.successfulAllocations = 0;
  }

  clone(): MemoryAllocator {
    const cloned = new MemoryAllocator(this.totalMemory);
    cloned.blocks = this.blocks.map(b => ({ ...b }));
    cloned.nextFitPointer = this.nextFitPointer;
    cloned.allocationAttempts = this.allocationAttempts;
    cloned.successfulAllocations = this.successfulAllocations;
    return cloned;
  }
}
