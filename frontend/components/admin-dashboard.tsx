"use client";

import React from 'react';
import {
  Card,
  CardBody,
  CardHeader,
  Progress,
  Button,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Chip,
  Avatar,
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';
import { getPhysicianProgress, Physician } from '../data/mock-physicians';
import { useTaskContext } from '../contexts/TaskContext';
import { useRole } from '../contexts/RoleContext';

export const AdminDashboard: React.FC = () => {
  const { physicians, tasks, getPhysicianMode, revertPhysicianToOnboarding } = useTaskContext();
  const { taskStatuses, rejectTask } = useRole();
  const [selectedPhysician, setSelectedPhysician] = React.useState<Physician | null>(null);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const progressRanges = [
    { min: 0, max: 25, label: '0-25%', color: 'danger' as const },
    { min: 26, max: 50, label: '26-50%', color: 'warning' as const },
    { min: 51, max: 75, label: '51-75%', color: 'primary' as const },
    { min: 76, max: 100, label: '76-100%', color: 'success' as const },
  ];

  const getPhysiciansByProgressRange = (min: number, max: number): Physician[] => {
    return physicians.filter(physician => {
      const progress = getPhysicianProgress(physician);
      return progress >= min && progress <= max;
    });
  };

  const handlePhysicianClick = (physician: Physician) => {
    setSelectedPhysician(physician);
    onOpen();
  };

  const getTaskById = (taskId: string) => {
    return tasks.find(t => t.id === taskId);
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h2 className="text-2xl font-semibold mb-2">Physician Onboarding Progress</h2>
        <p className="text-default-600 mb-6">
          Track and monitor physician onboarding completion across all departments
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {progressRanges.map((range, index) => {
          const physiciansInRange = getPhysiciansByProgressRange(range.min, range.max);
          
          return (
            <motion.div
              key={range.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="hover:scale-105 transition-transform">
                <CardBody className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Chip color={range.color} variant="flat" size="lg">
                      {range.label}
                    </Chip>
                    <span className="text-3xl font-bold text-foreground">
                      {physiciansInRange.length}
                    </span>
                  </div>
                  <p className="text-sm text-default-600 mb-4">
                    {physiciansInRange.length === 1 ? 'Physician' : 'Physicians'} in this range
                  </p>
                  {physiciansInRange.length > 0 && (
                    <div className="space-y-2">
                      {physiciansInRange.map(physician => {
                        const progress = getPhysicianProgress(physician);
                        return (
                          <div
                            key={physician.id}
                            className="p-3 bg-default-100 rounded-lg cursor-pointer hover:bg-default-200 transition-colors"
                            onClick={() => handlePhysicianClick(physician)}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Avatar
                                  size="sm"
                                  name={physician.name}
                                  className="text-tiny"
                                />
                                <div>
                                  <div className="flex items-center gap-1">
                                    <p className="text-sm font-medium">{physician.name}</p>
                                    {getPhysicianMode(physician.id) === 'cme' && (
                                      <Chip size="sm" color="success" variant="dot">
                                        CME
                                      </Chip>
                                    )}
                                  </div>
                                  <p className="text-xs text-default-500">{physician.department}</p>
                                </div>
                              </div>
                              <Chip size="sm" color={range.color} variant="flat">
                                {progress}%
                              </Chip>
                            </div>
                            <Progress
                              value={progress}
                              color={range.color}
                              size="sm"
                              className="mt-2"
                            />
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardBody>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Physician Detail Modal */}
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="2xl" scrollBehavior="inside">
        <ModalContent>
          {(onClose) => selectedPhysician && (
            <>
              <ModalHeader className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  <Avatar
                    size="lg"
                    name={selectedPhysician.name}
                  />
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold">{selectedPhysician.name}</h3>
                    <p className="text-sm text-default-500">{selectedPhysician.department}</p>
                  </div>
                  <div className="flex flex-col gap-2 items-end">
                    {getPhysicianMode(selectedPhysician.id) === 'cme' && (
                      <Chip
                        color="success"
                        variant="flat"
                        startContent={<Icon icon="lucide:graduation-cap" className="h-3 w-3" />}
                      >
                        CME Mode
                      </Chip>
                    )}
                    <Chip
                      color={
                        getPhysicianProgress(selectedPhysician) >= 76 ? 'success' :
                        getPhysicianProgress(selectedPhysician) >= 51 ? 'primary' :
                        getPhysicianProgress(selectedPhysician) >= 26 ? 'warning' : 'danger'
                      }
                      variant="flat"
                    >
                      {getPhysicianProgress(selectedPhysician)}% Complete
                    </Chip>
                  </div>
                </div>
              </ModalHeader>
              <ModalBody>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 p-4 bg-default-100 rounded-lg">
                    <div>
                      <p className="text-xs text-default-500">Email</p>
                      <p className="text-sm font-medium">{selectedPhysician.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-default-500">Start Date</p>
                      <p className="text-sm font-medium">{new Date(selectedPhysician.startDate).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-3">Task Completion Status</h4>
                    <div className="space-y-3">
                      {selectedPhysician.taskProgress.map(taskProgress => {
                        const task = getTaskById(taskProgress.taskId);
                        if (!task) return null;

                        return (
                          <div
                            key={taskProgress.taskId}
                            className={`p-3 rounded-lg border ${
                              taskProgress.isCompleted
                                ? 'border-success/30 bg-success/5'
                                : 'border-default-200'
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-2">
                                <Icon
                                  icon={taskProgress.isCompleted ? 'lucide:check-circle' : 'lucide:circle'}
                                  className={`h-5 w-5 ${
                                    taskProgress.isCompleted ? 'text-success' : 'text-default-400'
                                  }`}
                                />
                                <div>
                                  <p className="font-medium text-sm">{task.title}</p>
                                  <p className="text-xs text-default-500 mt-1">
                                    {task.category} • {task.estimatedTime < 60
                                      ? `${task.estimatedTime} min`
                                      : `${Math.floor(task.estimatedTime / 60)}h${task.estimatedTime % 60 ? ` ${task.estimatedTime % 60}m` : ''}`
                                    }
                                  </p>
                                  {taskProgress.completedAt && (
                                    <p className="text-xs text-success mt-1">
                                      Completed: {new Date(taskProgress.completedAt).toLocaleDateString()}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <Chip
                                size="sm"
                                color={taskProgress.isCompleted ? 'success' : 'default'}
                                variant="flat"
                              >
                                {taskProgress.isCompleted ? 'Done' : 'Pending'}
                              </Chip>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </ModalBody>
              <ModalFooter>
                <div className="flex justify-between items-center w-full">
                  <div>
                    {getPhysicianMode(selectedPhysician.id) === 'cme' && (
                      <Button
                        color="warning"
                        variant="flat"
                        startContent={<Icon icon="lucide:undo-2" />}
                        onPress={() => {
                          revertPhysicianToOnboarding(selectedPhysician.id);
                          
                          // Clear all task statuses from RoleContext as well
                          tasks.forEach(task => {
                            const status = taskStatuses.get(task.id);
                            if (status) {
                              rejectTask(task.id);
                            }
                          });
                          
                          onClose();
                        }}
                      >
                        Revert to Onboarding
                      </Button>
                    )}
                  </div>
                  <Button color="primary" variant="light" onPress={onClose}>
                    Close
                  </Button>
                </div>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};

