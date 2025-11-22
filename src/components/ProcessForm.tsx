import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Process } from '@/types/memory';

interface ProcessFormProps {
  onAddProcess: (process: Omit<Process, 'id'>) => void;
}

const PROCESS_COLORS = [
  'bg-memory-process1',
  'bg-memory-process2',
  'bg-memory-process3',
  'bg-memory-process4',
  'bg-memory-allocated',
];

export const ProcessForm = ({ onAddProcess }: ProcessFormProps) => {
  const [name, setName] = useState('');
  const [size, setSize] = useState('');
  const [colorIndex, setColorIndex] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !size || parseInt(size) <= 0) {
      return;
    }

    onAddProcess({
      name: name.trim(),
      size: parseInt(size),
      color: PROCESS_COLORS[colorIndex % PROCESS_COLORS.length],
    });

    setName('');
    setSize('');
    setColorIndex((prev) => (prev + 1) % PROCESS_COLORS.length);
  };

  return (
    <form onSubmit={handleSubmit} className="stat-card">
      <h3 className="text-sm font-semibold mb-3 text-foreground">Add Process</h3>
      
      <div className="space-y-3">
        <div>
          <Label htmlFor="process-name" className="text-xs">Process Name</Label>
          <Input
            id="process-name"
            type="text"
            placeholder="e.g., P1"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-8 text-sm"
          />
        </div>
        
        <div>
          <Label htmlFor="process-size" className="text-xs">Size (KB)</Label>
          <Input
            id="process-size"
            type="number"
            min="1"
            placeholder="e.g., 100"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="h-8 text-sm font-mono"
          />
        </div>

        <Button 
          type="submit" 
          className="w-full h-8 text-sm"
          disabled={!name.trim() || !size || parseInt(size) <= 0}
        >
          <Plus className="h-3 w-3 mr-1" />
          Add Process
        </Button>
      </div>
    </form>
  );
};
