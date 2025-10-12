"use client";

import React from 'react';
import { Checkbox, Tooltip, Chip, Button } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { useRole } from '../contexts/RoleContext';

interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
  isChecked: boolean;
  isApproved: boolean;
  dueDate?: string;
}

interface OnboardingTaskbarProps {
  tasks: Task[];
  onTaskCheck: (taskId: string, checked: boolean) => void;
  onTaskClick: (task: Task) => void;
}

export const OnboardingTaskbar: React.FC<OnboardingTaskbarProps> = ({ 
  tasks, 
  onTaskCheck,
  onTaskClick
}) => {
  const { role, taskStatuses, checkTask, uncheckTask, confirmTask, rejectTask } = useRole();
  const [isVertical, setIsVertical] = React.useState(false);
  
  // Check window width on mount and when resized
  React.useEffect(() => {
    const checkOrientation = () => {
      setIsVertical(window.innerWidth < 768);
    };
    
    // Initial check
    checkOrientation();
    
    // Add resize listener
    window.addEventListener('resize', checkOrientation);
    
    // Cleanup
    return () => {
      window.removeEventListener('resize', checkOrientation);
    };
  }, []);
  
  // Sort tasks by priority (high > medium > low)
  const sortedTasks = [...tasks].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
  
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-danger';
      case 'medium':
        return 'text-warning';
      case 'low':
        return 'text-default-500';
      default:
        return 'text-default-500';
    }
  };
  
  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'lucide:alert-triangle';
      case 'medium':
        return 'lucide:alert-circle';
      case 'low':
        return 'lucide:info';
      default:
        return 'lucide:circle';
    }
  };

  // Get status for each task
  const getTaskStatus = (taskId: string) => {
    return taskStatuses.get(taskId);
  };

  // Handle checkbox change based on role
  const handleCheckboxChange = (taskId: string, checked: boolean, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (role === 'physician') {
      // Physician can check/uncheck (creates pending state)
      if (checked) {
        checkTask(taskId);
      } else {
        uncheckTask(taskId);
      }
      onTaskCheck(taskId, checked);
    }
    // Admin can't directly check tasks via checkbox, must use approve buttons
  };

  return (
    <div className={`${isVertical ? 'flex flex-col space-y-2' : 'flex flex-wrap gap-2'}`}>
      {sortedTasks.map((task, index) => {
        const status = getTaskStatus(task.id);
        const isPending = status?.isPending || false;
        const isCompleted = status?.isCompleted || false;
        
        return (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            className={`
              ${isVertical ? 'w-full' : 'flex-1 min-w-[150px] max-w-[250px]'}
              ${isCompleted 
                ? 'bg-success/10 border-success/30' 
                : isPending 
                  ? 'bg-warning/10 border-warning/30' 
                  : 'bg-content1 border-default-200'
              }
              border rounded-medium p-3 cursor-pointer transition-all hover:border-primary/50
            `}
            onClick={() => onTaskClick(task)}
          >
            <div className="flex items-start gap-2">
              <Checkbox
                isSelected={isPending || isCompleted}
                isDisabled={isCompleted || (role === 'admin' && !isPending)}
                color={isCompleted ? "success" : isPending ? "warning" : "default"}
                onValueChange={(checked) => handleCheckboxChange(task.id, checked, event as any)}
                onClick={(e) => e.stopPropagation()}
                className="mt-0.5"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <Tooltip content={task.title}>
                    <h4 className={`text-sm font-medium truncate ${
                      isCompleted ? 'text-success' : 
                      isPending ? 'text-warning' : 
                      'text-foreground'
                    }`}>
                      {task.title}
                    </h4>
                  </Tooltip>
                  {isPending && (
                    <Chip size="sm" color="warning" variant="flat" className="ml-1">
                      Pending
                    </Chip>
                  )}
                  {isCompleted && (
                    <Chip size="sm" color="success" variant="flat" className="ml-1">
                      ✓
                    </Chip>
                  )}
                </div>
                <div className="flex items-center mt-1">
                  <Icon 
                    icon={getPriorityIcon(task.priority)} 
                    className={`h-3 w-3 mr-1 ${getPriorityColor(task.priority)}`} 
                  />
                  <span className="text-xs text-default-500 truncate">
                    {task.category}
                  </span>
                </div>
                
                {/* Admin approval buttons */}
                {role === 'admin' && isPending && (
                  <div className="flex gap-1 mt-2" onClick={(e) => e.stopPropagation()}>
                    <Button
                      size="sm"
                      color="success"
                      variant="flat"
                      onPress={() => confirmTask(task.id)}
                      startContent={<Icon icon="lucide:check" className="h-3 w-3" />}
                      className="h-6 min-w-0 px-2 text-xs"
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      color="danger"
                      variant="flat"
                      onPress={() => rejectTask(task.id)}
                      startContent={<Icon icon="lucide:x" className="h-3 w-3" />}
                      className="h-6 min-w-0 px-2 text-xs"
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </div>
              {isCompleted && (
                <Icon 
                  icon="lucide:check-circle-2" 
                  className="h-4 w-4 text-success flex-shrink-0" 
                />
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};