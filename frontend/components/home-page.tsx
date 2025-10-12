"use client";

import React from 'react';
import { 
  Card, 
  CardBody, 
  CardHeader, 
  Button, 
  Divider, 
  Modal, 
  ModalContent, 
  ModalHeader, 
  ModalBody, 
  ModalFooter,
  useDisclosure,
  Input,
  Select,
  SelectItem,
  Textarea,
  Chip,
  Checkbox,
  Progress,
  addToast
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { TaskSubmissionForm } from './task-submission-form';
import { mockOnboardingTasks } from '../data/mock-onboarding';
import { useRole } from '../contexts/RoleContext';
import { useTaskContext } from '../contexts/TaskContext';
import { CMEDeadlines } from './cme-deadlines';
import { CMEDeadline } from '../data/mock-cme';

interface Task {
  id: string;
  title: string;
  description: string;
  estimatedTime: number; // in minutes
  category: string;
  isChecked: boolean;
  isApproved: boolean;
  dueDate?: string;
}

interface HomePageProps {
  onNavigate?: (tab: string) => void;
}

const formatTime = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${remainingMinutes}m`;
};

const getTimeRange = (minutes: number): { label: string; color: 'default' | 'primary' | 'secondary' | 'success' } => {
  if (minutes <= 15) return { label: 'Quick (≤15 min)', color: 'success' };
  if (minutes <= 60) return { label: 'Short (16-60 min)', color: 'primary' };
  if (minutes <= 180) return { label: 'Medium (1-3h)', color: 'secondary' };
  return { label: 'Long (3h+)', color: 'default' };
};

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { role, getPendingTasksCount, getCompletedTasksCount } = useRole();
  const { 
    tasks, 
    currentPhysician, 
    updateTaskProgress, 
    getCurrentPhysicianProgress,
    cmeDeadlines,
    currentPhysicianMode,
    updateCMEDeadline,
    revertPhysicianToOnboarding
  } = useTaskContext();
  const [selectedTask, setSelectedTask] = React.useState<Task | null>(null);
  const [selectedCME, setSelectedCME] = React.useState<CMEDeadline | null>(null);
  const { isOpen: isTaskModalOpen, onOpen: onTaskModalOpen, onOpenChange: onTaskModalOpenChange } = useDisclosure();
  const { isOpen: isSubmitModalOpen, onOpen: onSubmitModalOpen, onOpenChange: onSubmitModalOpenChange } = useDisclosure();
  const { isOpen: isCMEModalOpen, onOpen: onCMEModalOpen, onOpenChange: onCMEModalOpenChange } = useDisclosure();
  
  const pendingTasks = getPendingTasksCount();
  const completedTasks = getCompletedTasksCount();
  const totalTasks = tasks.length;
  const progressPercentage = Math.round((completedTasks / totalTasks) * 100);
  
  const { checkTask, uncheckTask, confirmTask, rejectTask, taskStatuses } = useRole();
  const isInCMEMode = currentPhysicianMode === 'cme';
  
  // Sort tasks by estimated time
  const sortedTasks = [...tasks].sort((a, b) => a.estimatedTime - b.estimatedTime);
  
  const handleTaskCheck = (taskId: string, checked: boolean) => {
    if (role === 'physician' && currentPhysician) {
      // Update in TaskContext (syncs with admin view)
      updateTaskProgress(currentPhysician.id, taskId, checked);
      
      // Update in RoleContext (for approval workflow)
      if (checked) {
        checkTask(taskId);
      } else {
        uncheckTask(taskId);
      }
    }
  };
  
  const handleTaskApprove = (taskId: string) => {
    confirmTask(taskId);
  };
  
  const handleTaskReject = (taskId: string) => {
    rejectTask(taskId);
  };
  
  const handleTaskApproval = (taskId: string) => {
    confirmTask(taskId);
    console.log('Task approved:', taskId);
    onTaskModalOpenChange();
  };
  
  const handleTaskClick = (task: any) => {
    const status = taskStatuses.get(task.id);
    const taskWithStatus: Task = {
      ...task,
      isChecked: status?.isPending || false,
      isApproved: status?.isCompleted || false,
    };
    setSelectedTask(taskWithStatus);
    onTaskModalOpen();
  };
  
  const handleTaskSubmit = (newTask: Omit<Task, 'id' | 'isChecked' | 'isApproved'>) => {
    // This is not used in physician mode - handled by admin
    console.log('Task submission from physician view not implemented');
    onSubmitModalOpenChange();
  };

  const handleCMEDeadlineCheck = (deadlineId: string, checked: boolean) => {
    updateCMEDeadline(deadlineId, checked);
  };

  const handleCMEDeadlineClick = (deadline: CMEDeadline) => {
    setSelectedCME(deadline);
    onCMEModalOpen();
  };

  const handleRevertToOnboarding = () => {
    if (currentPhysician && confirm('Revert this physician back to onboarding tasks? This will clear all task progress.')) {
      revertPhysicianToOnboarding(currentPhysician.id);
      
      // Clear all task statuses from RoleContext as well
      tasks.forEach(task => {
        const status = taskStatuses.get(task.id);
        if (status) {
          rejectTask(task.id); // Remove from RoleContext
        }
      });
      
      addToast({
        title: 'Reverted to Onboarding',
        description: 'Physician has been reverted back to onboarding mode. All task progress cleared.',
        severity: 'success',
      });
    }
  };
  
  return (
    <div className="space-y-8">
      {/* Role Indicator Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className={role === 'admin' ? 'bg-primary/5 border-primary/20' : 'bg-default-50'}>
          <CardBody className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`${role === 'admin' ? 'bg-primary' : 'bg-default-300'} rounded-full p-2`}>
                  <Icon 
                    icon={role === 'admin' ? 'lucide:shield-check' : 'lucide:user'} 
                    className={`h-5 w-5 ${role === 'admin' ? 'text-white' : 'text-default-600'}`} 
                  />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">
                    {role === 'admin' ? 'Admin Mode' : 'Physician Mode'}
                  </h3>
                  <p className="text-xs text-default-600">
                    {role === 'admin' 
                      ? 'You can approve pending tasks from physicians'
                      : 'Check off tasks - they will be sent for admin approval'}
                  </p>
                </div>
              </div>
              {role === 'admin' && pendingTasks > 0 && (
                <Chip color="warning" variant="flat" size="lg">
                  {pendingTasks} tasks awaiting approval
                </Chip>
              )}
            </div>
          </CardBody>
        </Card>
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-center mb-8"
      >
        <div className="flex items-center justify-center gap-3">
          <h2 className="text-2xl font-semibold text-foreground mb-2">
            {isInCMEMode ? 'Continuing Medical Education' : 'Physician Onboarding Dashboard'}
          </h2>
          {isInCMEMode && (
            <Chip color="success" variant="flat" size="lg">
              <Icon icon="lucide:graduation-cap" className="mr-1" />
              CME Mode
            </Chip>
          )}
        </div>
        {isInCMEMode && role === 'admin' && (
          <Button
            color="warning"
            variant="flat"
            size="sm"
            startContent={<Icon icon="lucide:undo-2" />}
            onPress={handleRevertToOnboarding}
            className="mt-2"
          >
            Revert to Onboarding
          </Button>
        )}
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card className="mb-6">
          <CardBody className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-4">
              <div className="mb-4 md:mb-0">
                <h3 className="text-lg font-medium mb-1">
                  {role === 'admin' ? 'Task Management' : 'Your Progress'}
                </h3>
                <p className="text-default-600 text-sm">
                  {completedTasks} of {totalTasks} tasks completed
                  {pendingTasks > 0 && (
                    <span className="text-warning ml-1">
                      ({pendingTasks} {role === 'admin' ? 'pending approval' : 'awaiting approval'})
                    </span>
                  )}
                </p>
              </div>
              <div className="flex gap-2">
                {role === 'admin' && (
                  <Button 
                    color="primary" 
                    variant="flat" 
                    startContent={<Icon icon="lucide:plus" />}
                    onPress={onSubmitModalOpen}
                  >
                    Add Task
                  </Button>
                )}
                <Button 
                  color="primary" 
                  startContent={<Icon icon="lucide:help-circle" />}
                >
                  Get Help
                </Button>
              </div>
            </div>
            
            <Progress 
              value={progressPercentage} 
              color="primary" 
              className="mb-6" 
              showValueLabel={true}
              size="lg"
            />
          </CardBody>
        </Card>
      </motion.div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="px-6 py-4">
            <h3 className="text-lg font-medium">{isInCMEMode ? 'CME Deadlines' : 'Tasks'}</h3>
          </CardHeader>
          <CardBody className="px-6 py-4">
            {isInCMEMode ? (
              <CMEDeadlines 
                deadlines={cmeDeadlines}
                onDeadlineCheck={handleCMEDeadlineCheck}
                onDeadlineClick={handleCMEDeadlineClick}
              />
            ) : (
              <div className="space-y-4">
              {[
                { max: 15, label: 'Quick (≤15 min)', color: 'success' as const },
                { max: 60, label: 'Short (16-60 min)', color: 'primary' as const },
                { max: 180, label: 'Medium (1-3h)', color: 'secondary' as const },
                { max: Infinity, label: 'Long (3h+)', color: 'default' as const }
              ].map(({ max, label, color }, rangeIndex) => {
                const rangeMin = rangeIndex === 0 ? 0 : 
                  rangeIndex === 1 ? 16 : 
                  rangeIndex === 2 ? 61 : 181;
                const rangeTasks = sortedTasks.filter(task => 
                  task.estimatedTime >= rangeMin && task.estimatedTime <= max
                );
                if (rangeTasks.length === 0) return null;
                
                return (
                  <div key={label} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Chip 
                        color={color}
                        variant="flat"
                        size="sm"
                      >
                        {label}
                      </Chip>
                      <span className="text-xs text-default-500">
                        {rangeTasks.filter(t => {
                          const status = taskStatuses.get(t.id);
                          return status?.isCompleted;
                        }).length} of {rangeTasks.length} completed
                      </span>
                    </div>
                    
                    {rangeTasks.map((task) => {
                      const status = taskStatuses.get(task.id);
                      const taskProgress = getCurrentPhysicianProgress(task.id);
                      const isPending = status?.isPending || false;
                      const isCompleted = taskProgress?.isCompleted || status?.isCompleted || false;
                      
                      return (
                        <motion.div
                          key={task.id}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                          className={`border ${
                            isCompleted ? 'border-success/30 bg-success/5' : 
                            isPending ? 'border-warning/30 bg-warning/5' : 
                            'border-default-200'
                          } rounded-medium p-4 hover:border-primary/50 transition-colors cursor-pointer`}
                          onClick={() => handleTaskClick(task)}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-3">
                              <Checkbox
                                isSelected={isPending || isCompleted}
                                isDisabled={isCompleted || (role === 'admin' && !isPending)}
                                color={isCompleted ? "success" : isPending ? "warning" : "default"}
                                onValueChange={(checked) => {
                                  handleTaskCheck(task.id, checked);
                                  event?.stopPropagation();
                                }}
                                onClick={(e) => e.stopPropagation()}
                              />
                              <div className="flex-1">
                                <h4 className={`font-medium ${
                                  isCompleted ? 'text-success' : 
                                  isPending ? 'text-warning' : 
                                  'text-foreground'
                                }`}>
                                  {task.title}
                                </h4>
                                <p className="text-sm text-default-600 mt-1 line-clamp-2">
                                  {task.description}
                                </p>
                                <div className="flex items-center gap-2 mt-2 flex-wrap">
                                  <span className="text-xs bg-default-100 px-2 py-0.5 rounded-full text-default-700">
                                    {task.category}
                                  </span>
                                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full flex items-center">
                                    <Icon icon="lucide:clock" className="h-3 w-3 mr-1" />
                                    {formatTime(task.estimatedTime)}
                                  </span>
                                  {task.dueDate && (
                                    <span className="text-xs text-default-500 flex items-center">
                                      <Icon icon="lucide:calendar" className="h-3 w-3 mr-1" />
                                      Due: {task.dueDate}
                                    </span>
                                  )}
                                </div>
                                
                                {role === 'admin' && isPending && (
                                  <div className="flex gap-1 mt-2" onClick={(e) => e.stopPropagation()}>
                                    <Button
                                      size="sm"
                                      color="success"
                                      variant="flat"
                                      onPress={() => handleTaskApprove(task.id)}
                                      startContent={<Icon icon="lucide:check" className="h-3 w-3" />}
                                    >
                                      Approve
                                    </Button>
                                    <Button
                                      size="sm"
                                      color="danger"
                                      variant="flat"
                                      onPress={() => handleTaskReject(task.id)}
                                      startContent={<Icon icon="lucide:x" className="h-3 w-3" />}
                                    >
                                      Reject
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div>
                              {isCompleted ? (
                                <Chip color="success" size="sm" variant="flat">
                                  <div className="flex items-center gap-1">
                                    <Icon icon="lucide:check-circle" className="h-3 w-3" />
                                    <span>Approved</span>
                                  </div>
                                </Chip>
                              ) : isPending ? (
                                <Chip color="warning" size="sm" variant="flat">
                                  <div className="flex items-center gap-1">
                                    <Icon icon="lucide:clock" className="h-3 w-3" />
                                    <span>Pending</span>
                                  </div>
                                </Chip>
                              ) : (
                                <Chip color="default" size="sm" variant="flat">
                                  <div className="flex items-center gap-1">
                                    <Icon icon="lucide:circle" className="h-3 w-3" />
                                    <span>Incomplete</span>
                                  </div>
                                </Chip>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
            )}
          </CardBody>
        </Card>
        
        <Card>
          <CardHeader className="px-6 py-4">
            <h3 className="text-lg font-medium">Resources</h3>
          </CardHeader>
          <CardBody className="px-6 py-4">
            <div className="space-y-4">
              <div className="border border-default-200 rounded-medium p-4 hover:border-primary/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 rounded-full p-2">
                    <Icon icon="lucide:book-open" className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Hospital Orientation Guide</h4>
                    <p className="text-xs text-default-500 mt-1">PDF • 2.4 MB</p>
                  </div>
                </div>
              </div>
              
              <div className="border border-default-200 rounded-medium p-4 hover:border-primary/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 rounded-full p-2">
                    <Icon icon="lucide:video" className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">EHR Training Videos</h4>
                    <p className="text-xs text-default-500 mt-1">5 videos • 45 minutes</p>
                  </div>
                </div>
              </div>
              
              <div className="border border-default-200 rounded-medium p-4 hover:border-primary/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 rounded-full p-2">
                    <Icon icon="lucide:users" className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Department Contacts</h4>
                    <p className="text-xs text-default-500 mt-1">Directory • 12 departments</p>
                  </div>
                </div>
              </div>
              
              <div 
                className="border border-default-200 rounded-medium p-4 hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer"
                onClick={() => onNavigate?.('floormap')}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 rounded-full p-2">
                      <Icon icon="lucide:map" className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium text-foreground">Hospital Floor Maps</h4>
                      <p className="text-xs text-default-500 mt-1">Interactive • 5 floors</p>
                    </div>
                  </div>
                  <Icon icon="lucide:arrow-right" className="h-4 w-4 text-default-400" />
                </div>
              </div>
              
              <Divider className="my-4" />
              
              <div className="text-center">
                <Button color="primary" variant="flat" fullWidth>
                  View All Resources
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
      
      {/* Task Detail Modal */}
      <Modal isOpen={isTaskModalOpen} onOpenChange={onTaskModalOpenChange} size="lg">
        <ModalContent>
          {(onClose) => selectedTask && (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span>{selectedTask.title}</span>
                  <Chip 
                    color={getTimeRange(selectedTask.estimatedTime).color}
                    size="sm"
                    variant="flat"
                    startContent={<Icon icon="lucide:clock" className="h-3 w-3" />}
                  >
                    {formatTime(selectedTask.estimatedTime)}
                  </Chip>
                </div>
              </ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-default-600 mb-1">Description</h4>
                    <p className="text-foreground">{selectedTask.description}</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-default-600 mb-1">Category</h4>
                      <span className="text-foreground">{selectedTask.category}</span>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-default-600 mb-1">Estimated Time</h4>
                      <span className="text-foreground">{formatTime(selectedTask.estimatedTime)}</span>
                    </div>
                    
                    {selectedTask.dueDate && (
                      <div>
                        <h4 className="text-sm font-medium text-default-600 mb-1">Due Date</h4>
                        <span className="text-foreground">{selectedTask.dueDate}</span>
                      </div>
                    )}
                    
                    <div>
                      <h4 className="text-sm font-medium text-default-600 mb-1">Status</h4>
                      <Chip 
                        color={
                          selectedTask.isApproved ? 'success' : 
                          selectedTask.isChecked ? 'warning' : 
                          'default'
                        }
                        size="sm"
                        variant="flat"
                      >
                        {selectedTask.isApproved ? 'Approved' : 
                         selectedTask.isChecked ? 'Pending Approval' : 
                         'Incomplete'}
                      </Chip>
                    </div>
                  </div>
                  
                  <Divider />
                  
                  <div>
                    <h4 className="text-sm font-medium text-default-600 mb-2">Completion Status</h4>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        isSelected={selectedTask.isChecked || selectedTask.isApproved}
                        isDisabled={selectedTask.isApproved}
                        color={selectedTask.isApproved ? "primary" : "default"}
                        onValueChange={(checked) => handleTaskCheck(selectedTask.id, checked)}
                      >
                        Mark as completed
                      </Checkbox>
                    </div>
                    {selectedTask.isChecked && !selectedTask.isApproved && (
                      <p className="text-xs text-default-500 mt-2">
                        Your completion is pending administrator approval.
                      </p>
                    )}
                  </div>
                  
                  {selectedTask.isChecked && !selectedTask.isApproved && (
                    <div className="bg-warning-50 dark:bg-warning-900/20 p-4 rounded-medium">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon icon="lucide:alert-triangle" className="text-warning h-5 w-5" />
                        <h4 className="font-medium text-foreground">Administrator Approval Required</h4>
                      </div>
                      <p className="text-sm text-default-600">
                        This task has been marked as complete but requires administrator verification.
                        An administrator will review and approve this task shortly.
                      </p>
                    </div>
                  )}
                  
                  {/* Admin-only section (in a real app, this would be conditionally rendered based on user role) */}
                  <div className="bg-default-50 dark:bg-default-900/20 p-4 rounded-medium">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon icon="lucide:shield" className="text-primary h-5 w-5" />
                      <h4 className="font-medium text-foreground">Administrator Actions</h4>
                    </div>
                    <p className="text-sm text-default-600 mb-3">
                      As an administrator, you can approve this task completion or provide feedback.
                    </p>
                    <div className="flex gap-2">
                      <Button 
                        color="primary" 
                        onPress={() => handleTaskApproval(selectedTask.id)}
                        isDisabled={!selectedTask.isChecked || selectedTask.isApproved}
                      >
                        Approve Completion
                      </Button>
                      <Button 
                        variant="flat" 
                        color="danger"
                        isDisabled={!selectedTask.isChecked || selectedTask.isApproved}
                      >
                        Request Changes
                      </Button>
                    </div>
                  </div>
                </div>
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Close
                </Button>
                {!selectedTask.isApproved && (
                  <Button 
                    color="primary" 
                    onPress={() => {
                      handleTaskCheck(selectedTask.id, !selectedTask.isChecked);
                      onClose();
                    }}
                  >
                    {selectedTask.isChecked ? 'Unmark Completion' : 'Mark as Complete'}
                  </Button>
                )}
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
      
      {/* Task Submission Modal */}
      <Modal isOpen={isSubmitModalOpen} onOpenChange={onSubmitModalOpenChange} size="lg">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">
                Add New Task
              </ModalHeader>
              <ModalBody>
                <TaskSubmissionForm onSubmit={handleTaskSubmit} onCancel={onClose} />
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* CME Deadline Detail Modal */}
      <Modal isOpen={isCMEModalOpen} onOpenChange={onCMEModalOpenChange} size="lg">
        <ModalContent>
          {(onClose) => selectedCME && (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span>{selectedCME.title}</span>
                  <Chip 
                    color={selectedCME.priority === 'high' ? 'danger' : selectedCME.priority === 'medium' ? 'warning' : 'default'}
                    size="sm"
                    variant="flat"
                  >
                    {selectedCME.priority} priority
                  </Chip>
                </div>
              </ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-default-600 mb-1">Description</h4>
                    <p className="text-foreground">{selectedCME.description}</p>
                  </div>
                  
                  <div className="flex flex-wrap gap-4">
                    <div>
                      <h4 className="text-sm font-medium text-default-600 mb-1">Category</h4>
                      <span className="text-foreground">{selectedCME.category}</span>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-default-600 mb-1">CME Credits</h4>
                      <span className="text-foreground">{selectedCME.credits} {selectedCME.credits === 1 ? 'credit' : 'credits'}</span>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-default-600 mb-1">Deadline</h4>
                      <span className="text-foreground">{new Date(selectedCME.deadline).toLocaleDateString()}</span>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-default-600 mb-1">Status</h4>
                      <Chip 
                        color={selectedCME.isCompleted ? 'success' : 'default'}
                        size="sm"
                        variant="flat"
                      >
                        {selectedCME.isCompleted ? 'Completed' : 'Pending'}
                      </Chip>
                    </div>
                  </div>
                  
                  {selectedCME.isCompleted && selectedCME.completedDate && (
                    <div className="bg-success/10 p-3 rounded-medium">
                      <p className="text-sm text-success">
                        <Icon icon="lucide:check-circle" className="inline h-4 w-4 mr-1" />
                        Completed on {new Date(selectedCME.completedDate).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                  
                  <Divider />
                  
                  <div>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        isSelected={selectedCME.isCompleted}
                        color="success"
                        onValueChange={(checked) => handleCMEDeadlineCheck(selectedCME.id, checked)}
                      >
                        Mark as completed
                      </Checkbox>
                    </div>
                  </div>
                </div>
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Close
                </Button>
                <Button 
                  color="primary" 
                  onPress={() => {
                    handleCMEDeadlineCheck(selectedCME.id, !selectedCME.isCompleted);
                    onClose();
                  }}
                >
                  {selectedCME.isCompleted ? 'Mark as Incomplete' : 'Mark as Complete'}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};