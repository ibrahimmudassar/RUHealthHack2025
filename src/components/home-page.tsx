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

interface HomePageProps {
  onNavigate?: (tab: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { role, getPendingTasksCount, getCompletedTasksCount } = useRole();
  const [tasks, setTasks] = React.useState<Task[]>([...mockOnboardingTasks]);
  const [selectedTask, setSelectedTask] = React.useState<Task | null>(null);
  const { isOpen: isTaskModalOpen, onOpen: onTaskModalOpen, onOpenChange: onTaskModalOpenChange } = useDisclosure();
  const { isOpen: isSubmitModalOpen, onOpen: onSubmitModalOpen, onOpenChange: onSubmitModalOpenChange } = useDisclosure();
  
  const pendingTasks = getPendingTasksCount();
  const completedTasks = getCompletedTasksCount();
  const totalTasks = tasks.length;
  const progressPercentage = Math.round((completedTasks / totalTasks) * 100);
  
  const { checkTask, uncheckTask, confirmTask, rejectTask, taskStatuses } = useRole();
  
  const handleTaskCheck = (taskId: string, checked: boolean) => {
    if (role === 'onboarding') {
      if (checked) {
        checkTask(taskId);
      } else {
        uncheckTask(taskId);
      }
    }
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, isChecked: checked } : task
    ));
  };
  
  const handleTaskApprove = (taskId: string) => {
    confirmTask(taskId);
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, isApproved: true } : task
    ));
  };
  
  const handleTaskReject = (taskId: string) => {
    rejectTask(taskId);
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, isChecked: false } : task
    ));
  };
  
  const handleTaskApproval = (taskId: string) => {
    setTasks(tasks.map(task => 
      task.id === taskId ? { ...task, isApproved: true } : task
    ));
    
    console.log('Task approved:', taskId);
    
    onTaskModalOpenChange();
  };
  
  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    onTaskModalOpen();
  };
  
  const handleTaskSubmit = (newTask: Omit<Task, 'id' | 'isChecked' | 'isApproved'>) => {
    const task: Task = {
      ...newTask,
      id: `task-${Date.now()}`,
      isChecked: false,
      isApproved: false
    };
    
    setTasks([...tasks, task]);
    onSubmitModalOpenChange();
    
    console.log('Task added:', task);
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
                    {role === 'admin' ? 'Admin Mode' : 'Onboarding Mode'}
                  </h3>
                  <p className="text-xs text-default-600">
                    {role === 'admin' 
                      ? 'You can approve pending tasks from onboarding users'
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
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Doctor Onboarding Dashboard
        </h2>
        <p className="text-default-600 max-w-2xl mx-auto">
          Track your onboarding progress, complete required tasks, and get up to speed with hospital protocols.
        </p>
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
                  {role === 'admin' ? 'Task Management' : 'Onboarding Progress'}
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
            <h3 className="text-lg font-medium">Onboarding Tasks</h3>
          </CardHeader>
          <CardBody className="px-6 py-4">
            <div className="space-y-4">
              {['high', 'medium', 'low'].map((priority) => {
                const priorityTasks = tasks.filter(task => task.priority === priority);
                if (priorityTasks.length === 0) return null;
                
                return (
                  <div key={priority} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Chip 
                        color={
                          priority === 'high' ? 'danger' : 
                          priority === 'medium' ? 'warning' : 
                          'default'
                        }
                        variant="flat"
                        size="sm"
                      >
                        {priority.charAt(0).toUpperCase() + priority.slice(1)} Priority
                      </Chip>
                      <span className="text-xs text-default-500">
                        {priorityTasks.filter(t => t.isApproved).length} of {priorityTasks.length} completed
                      </span>
                    </div>
                    
                    {priorityTasks.map((task) => {
                      const status = taskStatuses.get(task.id);
                      const isPending = status?.isPending || false;
                      const isCompleted = status?.isCompleted || false;
                      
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
                                <div className="flex items-center gap-2 mt-2">
                                  <span className="text-xs bg-default-100 px-2 py-0.5 rounded-full text-default-700">
                                    {task.category}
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
          </CardBody>
        </Card>
        
        <Card>
          <CardHeader className="px-6 py-4">
            <h3 className="text-lg font-medium">Onboarding Resources</h3>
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
                    color={
                      selectedTask.priority === 'high' ? 'danger' : 
                      selectedTask.priority === 'medium' ? 'warning' : 
                      'default'
                    }
                    size="sm"
                    variant="flat"
                  >
                    {selectedTask.priority.charAt(0).toUpperCase() + selectedTask.priority.slice(1)} Priority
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
                Add New Onboarding Task
              </ModalHeader>
              <ModalBody>
                <TaskSubmissionForm onSubmit={handleTaskSubmit} onCancel={onClose} />
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};