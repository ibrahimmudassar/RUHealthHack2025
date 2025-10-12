"use client";

import React from 'react';
import { Checkbox, Tooltip, Chip, Progress, Card, CardBody } from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { CMEDeadline } from '../data/mock-cme';

interface CMEDeadlinesProps {
  deadlines: CMEDeadline[];
  onDeadlineCheck: (deadlineId: string, checked: boolean) => void;
  onDeadlineClick: (deadline: CMEDeadline) => void;
}

export const CMEDeadlines: React.FC<CMEDeadlinesProps> = ({ 
  deadlines, 
  onDeadlineCheck,
  onDeadlineClick
}) => {
  const [isVertical, setIsVertical] = React.useState(false);
  
  // Check window width on mount and when resized
  React.useEffect(() => {
    const checkOrientation = () => {
      setIsVertical(window.innerWidth < 768);
    };
    
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    
    return () => {
      window.removeEventListener('resize', checkOrientation);
    };
  }, []);
  
  // Sort deadlines by priority and date
  const sortedDeadlines = [...deadlines].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });
  
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'danger';
      case 'medium':
        return 'warning';
      case 'low':
        return 'default';
      default:
        return 'default';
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

  const getDaysUntilDeadline = (deadline: string) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const formatDeadline = (deadline: string) => {
    const days = getDaysUntilDeadline(deadline);
    if (days < 0) return 'Overdue';
    if (days === 0) return 'Due Today';
    if (days === 1) return 'Due Tomorrow';
    if (days <= 7) return `${days} days left`;
    return new Date(deadline).toLocaleDateString();
  };

  const totalCredits = deadlines.reduce((sum, d) => sum + d.credits, 0);
  const completedCredits = deadlines
    .filter(d => d.isCompleted)
    .reduce((sum, d) => sum + d.credits, 0);
  const completionPercentage = totalCredits > 0 ? (completedCredits / totalCredits) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* CME Progress Summary */}
      <Card>
        <CardBody className="p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Icon icon="lucide:graduation-cap" className="h-5 w-5 text-primary" />
              <h3 className="font-semibold">CME Progress</h3>
            </div>
            <div className="text-sm text-default-600">
              <span className="font-semibold text-primary">{completedCredits}</span> / {totalCredits} credits
            </div>
          </div>
          <Progress 
            value={completionPercentage} 
            color="primary" 
            size="sm"
            className="mb-1"
          />
          <p className="text-xs text-default-500">
            {deadlines.filter(d => d.isCompleted).length} of {deadlines.length} requirements completed
          </p>
        </CardBody>
      </Card>

      {/* CME Deadlines List */}
      <div className={`${isVertical ? 'flex flex-col space-y-2' : 'flex flex-wrap gap-2'}`}>
        {sortedDeadlines.map((deadline, index) => {
          const daysLeft = getDaysUntilDeadline(deadline.deadline);
          const isOverdue = daysLeft < 0;
          const isUrgent = daysLeft >= 0 && daysLeft <= 7;
          
          return (
            <motion.div
              key={deadline.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
              className={`
                ${isVertical ? 'w-full' : 'flex-1 min-w-[200px] max-w-[280px]'}
                ${deadline.isCompleted 
                  ? 'bg-success/10 border-success/30' 
                  : isOverdue
                    ? 'bg-danger/10 border-danger/30'
                    : isUrgent
                      ? 'bg-warning/10 border-warning/30'
                      : 'bg-content1 border-default-200'
                }
                border rounded-medium p-3 cursor-pointer transition-all hover:border-primary/50
              `}
              onClick={() => onDeadlineClick(deadline)}
            >
              <div className="flex items-start gap-2">
                <Checkbox
                  isSelected={deadline.isCompleted}
                  color={deadline.isCompleted ? "success" : "default"}
                  onValueChange={(checked) => {
                    const event = window.event as any;
                    event?.stopPropagation();
                    onDeadlineCheck(deadline.id, checked);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="mt-0.5"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <Tooltip content={deadline.title}>
                      <h4 className={`text-sm font-medium truncate ${
                        deadline.isCompleted ? 'text-success line-through' : 
                        isOverdue ? 'text-danger' :
                        'text-foreground'
                      }`}>
                        {deadline.title}
                      </h4>
                    </Tooltip>
                  </div>
                  
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center gap-1">
                      <Icon 
                        icon={getPriorityIcon(deadline.priority)} 
                        className={`h-3 w-3 ${
                          deadline.isCompleted ? 'text-success' :
                          isOverdue ? 'text-danger' :
                          isUrgent ? 'text-warning' :
                          'text-default-500'
                        }`} 
                      />
                      <span className="text-xs text-default-500 truncate">
                        {deadline.category}
                      </span>
                    </div>
                    {deadline.credits > 0 && (
                      <Chip size="sm" variant="flat" color="primary">
                        {deadline.credits} CME
                      </Chip>
                    )}
                  </div>

                  <div className="mt-1 flex items-center gap-1">
                    <Icon 
                      icon="lucide:calendar" 
                      className={`h-3 w-3 ${
                        isOverdue ? 'text-danger' : 
                        isUrgent ? 'text-warning' : 
                        'text-default-500'
                      }`}
                    />
                    <span className={`text-xs ${
                      isOverdue ? 'text-danger font-semibold' : 
                      isUrgent ? 'text-warning' : 
                      'text-default-500'
                    }`}>
                      {formatDeadline(deadline.deadline)}
                    </span>
                  </div>
                </div>
                
                {deadline.isCompleted && (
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
    </div>
  );
};

