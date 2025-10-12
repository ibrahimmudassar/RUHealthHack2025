"use client";

import React from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Chip,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { TaskSubmissionForm } from './task-submission-form';
import { useTaskContext } from '../contexts/TaskContext';

interface Task {
  id: string;
  title: string;
  description: string;
  estimatedTime: number;
  category: string;
  dueDate?: string;
}

export const TaskManagement: React.FC = () => {
  const { tasks, addTask, deleteTask } = useTaskContext();
  const [selectedTask, setSelectedTask] = React.useState<Task | null>(null);
  const { isOpen: isAddModalOpen, onOpen: onAddModalOpen, onOpenChange: onAddModalOpenChange } = useDisclosure();
  const { isOpen: isDeleteModalOpen, onOpen: onDeleteModalOpen, onOpenChange: onDeleteModalOpenChange } = useDisclosure();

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

  const handleAddTask = (newTask: Omit<Task, 'id'>) => {
    addTask(newTask);
    onAddModalOpenChange();
    alert('Task added successfully! This task will appear for all physicians.');
  };

  const handleDeleteClick = (task: Task) => {
    setSelectedTask(task);
    onDeleteModalOpen();
  };

  const handleConfirmDelete = () => {
    if (selectedTask) {
      deleteTask(selectedTask.id);
      onDeleteModalOpenChange();
      alert('Task deleted successfully! This task has been removed for all physicians.');
      setSelectedTask(null);
    }
  };

  const sortedTasks = [...tasks].sort((a, b) => a.estimatedTime - b.estimatedTime);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Task Management</h2>
          <p className="text-default-600 mt-1">
            Manage onboarding tasks for all physicians
          </p>
        </div>
        <Button
          color="primary"
          startContent={<Icon icon="lucide:plus" />}
          onPress={onAddModalOpen}
        >
          Add New Task
        </Button>
      </div>

      <Card>
        <CardHeader className="px-6 py-4 flex justify-between items-center">
          <h3 className="text-lg font-medium">All Tasks ({tasks.length})</h3>
          <Chip color="primary" variant="flat">
            Global Tasks
          </Chip>
        </CardHeader>
        <CardBody className="px-6 py-4">
          <div className="space-y-3">
            {sortedTasks.map((task, index) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="border border-default-200 rounded-lg p-4 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium">{task.title}</h4>
                      <Chip size="sm" color="primary" variant="flat">
                        {formatTime(task.estimatedTime)}
                      </Chip>
                      <Chip size="sm" color="default" variant="flat">
                        {task.category}
                      </Chip>
                    </div>
                    <p className="text-sm text-default-600 mb-2">
                      {task.description}
                    </p>
                    {task.dueDate && (
                      <p className="text-xs text-default-500 flex items-center">
                        <Icon icon="lucide:calendar" className="h-3 w-3 mr-1" />
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      isIconOnly
                      size="sm"
                      color="danger"
                      variant="flat"
                      onPress={() => handleDeleteClick(task)}
                    >
                      <Icon icon="lucide:trash-2" className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Add Task Modal */}
      <Modal isOpen={isAddModalOpen} onOpenChange={onAddModalOpenChange} size="lg">
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Add New Task</ModalHeader>
              <ModalBody>
                <div className="mb-4 p-3 bg-warning/10 border border-warning/20 rounded-lg">
                  <p className="text-sm text-warning-600 flex items-start">
                    <Icon icon="lucide:alert-triangle" className="h-4 w-4 mr-2 mt-0.5" />
                    This task will be added to all physicians' task lists.
                  </p>
                </div>
                <TaskSubmissionForm onSubmit={handleAddTask} onCancel={onClose} />
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={isDeleteModalOpen} onOpenChange={onDeleteModalOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader>Confirm Delete</ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <p>Are you sure you want to delete this task?</p>
                  {selectedTask && (
                    <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg">
                      <p className="font-medium text-sm">{selectedTask.title}</p>
                      <p className="text-xs text-default-600 mt-1">{selectedTask.category}</p>
                    </div>
                  )}
                  <div className="p-3 bg-warning/10 border border-warning/20 rounded-lg">
                    <p className="text-sm text-warning-600 flex items-start">
                      <Icon icon="lucide:alert-triangle" className="h-4 w-4 mr-2 mt-0.5" />
                      This will remove the task from all physicians' task lists.
                    </p>
                  </div>
                </div>
              </ModalBody>
              <ModalFooter>
                <Button variant="light" onPress={onClose}>
                  Cancel
                </Button>
                <Button color="danger" onPress={handleConfirmDelete}>
                  Delete Task
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

