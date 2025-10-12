"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { mockOnboardingTasks } from '../data/mock-onboarding';
import { mockPhysicians, Physician, PhysicianTaskProgress } from '../data/mock-physicians';
import { mockCMEDeadlines, CMEDeadline } from '../data/mock-cme';

interface Task {
  id: string;
  title: string;
  description: string;
  estimatedTime: number;
  category: string;
  dueDate?: string;
}

interface PhysicianMode {
  physicianId: string;
  mode: 'onboarding' | 'cme';
  onboardingCompletedAt?: string;
}

interface TaskContextType {
  tasks: Task[];
  physicians: Physician[];
  currentPhysician: Physician | null;
  cmeDeadlines: CMEDeadline[];
  currentPhysicianMode: 'onboarding' | 'cme';
  addTask: (task: Omit<Task, 'id'>) => void;
  deleteTask: (taskId: string) => void;
  updateTaskProgress: (physicianId: string, taskId: string, isCompleted: boolean, completedAt?: string) => void;
  getCurrentPhysicianProgress: (taskId: string) => PhysicianTaskProgress | undefined;
  updateCMEDeadline: (deadlineId: string, isCompleted: boolean) => void;
  revertPhysicianToOnboarding: (physicianId: string) => void;
  getPhysicianMode: (physicianId: string) => 'onboarding' | 'cme';
  allTasksCompleted: () => boolean;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

const TASKS_STORAGE_KEY = 'hospital-kb-tasks';
const PHYSICIANS_STORAGE_KEY = 'hospital-kb-physicians';
const PHYSICIAN_MODES_STORAGE_KEY = 'hospital-kb-physician-modes';
const CME_DEADLINES_STORAGE_KEY = 'hospital-kb-cme-deadlines';
const CURRENT_USER_ID = 'phys-current-user';

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>(mockOnboardingTasks.map(t => ({ ...t })));
  const [physicians, setPhysicians] = useState<Physician[]>([]);
  const [currentPhysician, setCurrentPhysician] = useState<Physician | null>(null);
  const [physicianModes, setPhysicianModes] = useState<Map<string, PhysicianMode>>(new Map());
  const [cmeDeadlines, setCMEDeadlines] = useState<CMEDeadline[]>([...mockCMEDeadlines]);
  const [currentPhysicianMode, setCurrentPhysicianMode] = useState<'onboarding' | 'cme'>('onboarding');

  // Initialize data on mount
  useEffect(() => {
    try {
      // Load tasks
      const storedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      } else {
        // Save initial tasks
        localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(mockOnboardingTasks));
      }

      // Load CME deadlines
      const storedCME = localStorage.getItem(CME_DEADLINES_STORAGE_KEY);
      if (storedCME) {
        setCMEDeadlines(JSON.parse(storedCME));
      } else {
        localStorage.setItem(CME_DEADLINES_STORAGE_KEY, JSON.stringify(mockCMEDeadlines));
      }

      // Load physician modes
      const storedModes = localStorage.getItem(PHYSICIAN_MODES_STORAGE_KEY);
      if (storedModes) {
        const parsed = JSON.parse(storedModes);
        const modesMap = new Map<string, PhysicianMode>();
        Object.entries(parsed).forEach(([key, value]) => {
          modesMap.set(key, value as PhysicianMode);
        });
        setPhysicianModes(modesMap);
      }

      // Load physicians
      const storedPhysicians = localStorage.getItem(PHYSICIANS_STORAGE_KEY);
      if (storedPhysicians) {
        const loadedPhysicians = JSON.parse(storedPhysicians);
        setPhysicians(loadedPhysicians);
        
        // Find current user
        const currentUser = loadedPhysicians.find((p: Physician) => p.id === CURRENT_USER_ID);
        if (currentUser) {
          setCurrentPhysician(currentUser);
        }
      } else {
        // Create current user physician and add to mock data
        const currentUser: Physician = {
          id: CURRENT_USER_ID,
          name: "Dr. You (Current User)",
          department: "Your Department",
          email: "you@hospital.com",
          startDate: new Date().toISOString().split('T')[0],
          taskProgress: tasks.map(task => ({
            taskId: task.id,
            isCompleted: false,
          }))
        };

        const allPhysicians = [currentUser, ...mockPhysicians];
        setPhysicians(allPhysicians);
        setCurrentPhysician(currentUser);
        localStorage.setItem(PHYSICIANS_STORAGE_KEY, JSON.stringify(allPhysicians));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }, []);

  // Save tasks when they change
  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    }
  }, [tasks]);

  // Save physicians when they change
  useEffect(() => {
    if (physicians.length > 0) {
      localStorage.setItem(PHYSICIANS_STORAGE_KEY, JSON.stringify(physicians));
    }
  }, [physicians]);

  // Save CME deadlines when they change
  useEffect(() => {
    if (cmeDeadlines.length > 0) {
      localStorage.setItem(CME_DEADLINES_STORAGE_KEY, JSON.stringify(cmeDeadlines));
    }
  }, [cmeDeadlines]);

  // Save physician modes when they change (including empty state for deletions)
  useEffect(() => {
    const obj: Record<string, PhysicianMode> = {};
    physicianModes.forEach((value, key) => {
      obj[key] = value;
    });
    localStorage.setItem(PHYSICIAN_MODES_STORAGE_KEY, JSON.stringify(obj));
  }, [physicianModes]);

  // Check if current physician should switch to CME mode
  useEffect(() => {
    if (currentPhysician) {
      const mode = physicianModes.get(currentPhysician.id);
      if (mode) {
        setCurrentPhysicianMode(mode.mode);
      } else {
        // Check if all tasks are completed
        const allCompleted = currentPhysician.taskProgress.every(tp => tp.isCompleted);
        if (allCompleted && tasks.length > 0) {
          // Switch to CME mode automatically
          const newMode: PhysicianMode = {
            physicianId: currentPhysician.id,
            mode: 'cme',
            onboardingCompletedAt: new Date().toISOString()
          };
          setPhysicianModes(prev => {
            const newMap = new Map(prev);
            newMap.set(currentPhysician.id, newMode);
            return newMap;
          });
          setCurrentPhysicianMode('cme');
        } else {
          setCurrentPhysicianMode('onboarding');
        }
      }
    }
  }, [currentPhysician, physicianModes, tasks]);

  const addTask = (newTask: Omit<Task, 'id'>) => {
    const task: Task = {
      ...newTask,
      id: `task-${Date.now()}`,
    };

    // Add task to task list
    const updatedTasks = [...tasks, task].sort((a, b) => a.estimatedTime - b.estimatedTime);
    setTasks(updatedTasks);

    // Add task to all physicians' progress
    const updatedPhysicians = physicians.map(physician => ({
      ...physician,
      taskProgress: [
        ...physician.taskProgress,
        { taskId: task.id, isCompleted: false }
      ]
    }));
    setPhysicians(updatedPhysicians);

    // Update current physician
    if (currentPhysician) {
      const updatedCurrentPhysician = {
        ...currentPhysician,
        taskProgress: [
          ...currentPhysician.taskProgress,
          { taskId: task.id, isCompleted: false }
        ]
      };
      setCurrentPhysician(updatedCurrentPhysician);
    }
  };

  const deleteTask = (taskId: string) => {
    // Remove task from task list
    const updatedTasks = tasks.filter(t => t.id !== taskId);
    setTasks(updatedTasks);

    // Remove task from all physicians' progress
    const updatedPhysicians = physicians.map(physician => ({
      ...physician,
      taskProgress: physician.taskProgress.filter(tp => tp.taskId !== taskId)
    }));
    setPhysicians(updatedPhysicians);

    // Update current physician
    if (currentPhysician) {
      const updatedCurrentPhysician = {
        ...currentPhysician,
        taskProgress: currentPhysician.taskProgress.filter(tp => tp.taskId !== taskId)
      };
      setCurrentPhysician(updatedCurrentPhysician);
    }
  };

  const updateTaskProgress = (physicianId: string, taskId: string, isCompleted: boolean, completedAt?: string) => {
    const updatedPhysicians = physicians.map(physician => {
      if (physician.id === physicianId) {
        const updatedProgress = physician.taskProgress.map(tp => {
          if (tp.taskId === taskId) {
            return {
              ...tp,
              isCompleted,
              completedAt: isCompleted ? (completedAt || new Date().toISOString()) : undefined
            };
          }
          return tp;
        });
        return { ...physician, taskProgress: updatedProgress };
      }
      return physician;
    });

    setPhysicians(updatedPhysicians);

    // Update current physician if it's the current user
    if (physicianId === CURRENT_USER_ID && currentPhysician) {
      const updatedProgress = currentPhysician.taskProgress.map(tp => {
        if (tp.taskId === taskId) {
          return {
            ...tp,
            isCompleted,
            completedAt: isCompleted ? (completedAt || new Date().toISOString()) : undefined
          };
        }
        return tp;
      });
      setCurrentPhysician({ ...currentPhysician, taskProgress: updatedProgress });
    }
  };

  const getCurrentPhysicianProgress = (taskId: string): PhysicianTaskProgress | undefined => {
    if (!currentPhysician) return undefined;
    return currentPhysician.taskProgress.find(tp => tp.taskId === taskId);
  };

  const updateCMEDeadline = (deadlineId: string, isCompleted: boolean) => {
    setCMEDeadlines(prev => prev.map(deadline => {
      if (deadline.id === deadlineId) {
        return {
          ...deadline,
          isCompleted,
          completedDate: isCompleted ? new Date().toISOString() : undefined
        };
      }
      return deadline;
    }));
  };

  const revertPhysicianToOnboarding = (physicianId: string) => {
    // Remove the physician from CME mode and immediately save to localStorage
    setPhysicianModes(prev => {
      const newMap = new Map(prev);
      newMap.delete(physicianId);
      
      // Immediately save to localStorage
      const obj: Record<string, PhysicianMode> = {};
      newMap.forEach((value, key) => {
        obj[key] = value;
      });
      // Save even if empty to ensure the deletion is persisted
      localStorage.setItem(PHYSICIAN_MODES_STORAGE_KEY, JSON.stringify(obj));
      
      return newMap;
    });
    
    // Clear all task completions for this physician
    const updatedPhysicians = physicians.map(physician => {
      if (physician.id === physicianId) {
        return {
          ...physician,
          taskProgress: physician.taskProgress.map(tp => ({
            ...tp,
            isCompleted: false,
            completedAt: undefined
          }))
        };
      }
      return physician;
    });
    setPhysicians(updatedPhysicians);
    
    // If it's the current physician, update their state and mode immediately
    if (currentPhysician && currentPhysician.id === physicianId) {
      const updatedCurrentPhysician = {
        ...currentPhysician,
        taskProgress: currentPhysician.taskProgress.map(tp => ({
          ...tp,
          isCompleted: false,
          completedAt: undefined
        }))
      };
      setCurrentPhysician(updatedCurrentPhysician);
      setCurrentPhysicianMode('onboarding');
    }
  };

  const getPhysicianMode = (physicianId: string): 'onboarding' | 'cme' => {
    const mode = physicianModes.get(physicianId);
    return mode ? mode.mode : 'onboarding';
  };

  const allTasksCompleted = (): boolean => {
    if (!currentPhysician || tasks.length === 0) return false;
    return currentPhysician.taskProgress.every(tp => tp.isCompleted);
  };

  const value: TaskContextType = {
    tasks,
    physicians,
    currentPhysician,
    cmeDeadlines,
    currentPhysicianMode,
    addTask,
    deleteTask,
    updateTaskProgress,
    getCurrentPhysicianProgress,
    updateCMEDeadline,
    revertPhysicianToOnboarding,
    getPhysicianMode,
    allTasksCompleted,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};

export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
};

