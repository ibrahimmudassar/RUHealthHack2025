import React from 'react';
import { 
  Button, 
  Input, 
  Select, 
  SelectItem, 
  Textarea
} from '@heroui/react';

interface Task {
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
  dueDate?: string;
}

interface TaskSubmissionFormProps {
  onSubmit: (task: Task) => void;
  onCancel: () => void;
}

export const TaskSubmissionForm: React.FC<TaskSubmissionFormProps> = ({ onSubmit, onCancel }) => {
  const [task, setTask] = React.useState<Task>({
    title: '',
    description: '',
    priority: 'medium',
    category: 'Credentials',
    dueDate: ''
  });
  
  const handleChange = (field: keyof Task, value: string) => {
    setTask({ ...task, [field]: value });
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(task);
  };
  
  const categories = [
    "Credentials",
    "Training",
    "Documentation",
    "System Access",
    "Orientation",
    "Compliance",
    "Equipment",
    "Administrative"
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Task Title"
        placeholder="Enter task title"
        value={task.title}
        onChange={(e) => handleChange('title', e.target.value)}
        isRequired
      />
      
      <Textarea
        label="Description"
        placeholder="Enter task description"
        value={task.description}
        onChange={(e) => handleChange('description', e.target.value)}
        minRows={3}
        isRequired
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Priority"
          placeholder="Select priority"
          selectedKeys={[task.priority]}
          onChange={(e) => handleChange('priority', e.target.value as 'high' | 'medium' | 'low')}
        >
          <SelectItem key="high">High Priority</SelectItem>
          <SelectItem key="medium">Medium Priority</SelectItem>
          <SelectItem key="low">Low Priority</SelectItem>
        </Select>
        
        <Select
          label="Category"
          placeholder="Select category"
          selectedKeys={[task.category]}
          onChange={(e) => handleChange('category', e.target.value)}
        >
          {categories.map((category) => (
            <SelectItem key={category}>{category}</SelectItem>
          ))}
        </Select>
      </div>
      
      <Input
        type="date"
        label="Due Date (Optional)"
        placeholder="Select due date"
        value={task.dueDate}
        onChange={(e) => handleChange('dueDate', e.target.value)}
      />
      
      <div className="flex justify-end gap-2 pt-2">
        <Button color="danger" variant="light" onPress={onCancel}>
          Cancel
        </Button>
        <Button color="primary" type="submit">
          Add Task
        </Button>
      </div>
    </form>
  );
};