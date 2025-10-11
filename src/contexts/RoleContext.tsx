import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type UserRole = 'admin' | 'onboarding';

export interface TaskStatus {
  taskId: string;
  checkedBy: 'onboarding' | null;
  checkedAt: string | null;
  confirmedBy: 'admin' | null;
  confirmedAt: string | null;
  isPending: boolean;
  isCompleted: boolean;
}

interface RoleContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  taskStatuses: Map<string, TaskStatus>;
  checkTask: (taskId: string) => void;
  uncheckTask: (taskId: string) => void;
  confirmTask: (taskId: string) => void;
  rejectTask: (taskId: string) => void;
  getPendingTasksCount: () => number;
  getCompletedTasksCount: () => number;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

const ROLE_STORAGE_KEY = 'hospital-kb-user-role';
const TASK_STATUS_STORAGE_KEY = 'hospital-kb-task-statuses';

export const RoleProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [role, setRoleState] = useState<UserRole>('onboarding');
  const [taskStatuses, setTaskStatuses] = useState<Map<string, TaskStatus>>(new Map());

  // Load role from localStorage on mount
  useEffect(() => {
    try {
      const storedRole = localStorage.getItem(ROLE_STORAGE_KEY);
      if (storedRole === 'admin' || storedRole === 'onboarding') {
        setRoleState(storedRole);
      }
    } catch (error) {
      console.error('Error loading role from storage:', error);
    }
  }, []);

  // Load task statuses from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(TASK_STATUS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const map = new Map<string, TaskStatus>();
        Object.entries(parsed).forEach(([key, value]) => {
          map.set(key, value as TaskStatus);
        });
        setTaskStatuses(map);
      }
    } catch (error) {
      console.error('Error loading task statuses from storage:', error);
    }
  }, []);

  // Save role to localStorage when it changes
  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    localStorage.setItem(ROLE_STORAGE_KEY, newRole);
  };

  // Save task statuses to localStorage when they change
  useEffect(() => {
    try {
      const obj: Record<string, TaskStatus> = {};
      taskStatuses.forEach((value, key) => {
        obj[key] = value;
      });
      localStorage.setItem(TASK_STATUS_STORAGE_KEY, JSON.stringify(obj));
    } catch (error) {
      console.error('Error saving task statuses to storage:', error);
    }
  }, [taskStatuses]);

  // Onboarding user checks a task (pending admin approval)
  const checkTask = (taskId: string) => {
    setTaskStatuses(prev => {
      const newMap = new Map(prev);
      newMap.set(taskId, {
        taskId,
        checkedBy: 'onboarding',
        checkedAt: new Date().toISOString(),
        confirmedBy: null,
        confirmedAt: null,
        isPending: true,
        isCompleted: false
      });
      return newMap;
    });
  };

  // Onboarding user unchecks a task
  const uncheckTask = (taskId: string) => {
    setTaskStatuses(prev => {
      const newMap = new Map(prev);
      const current = newMap.get(taskId);
      
      // Only allow unchecking if not yet confirmed by admin
      if (current && !current.confirmedBy) {
        newMap.delete(taskId);
      }
      return newMap;
    });
  };

  // Admin confirms a pending task
  const confirmTask = (taskId: string) => {
    setTaskStatuses(prev => {
      const newMap = new Map(prev);
      const current = newMap.get(taskId);
      
      if (current && current.isPending) {
        newMap.set(taskId, {
          ...current,
          confirmedBy: 'admin',
          confirmedAt: new Date().toISOString(),
          isPending: false,
          isCompleted: true
        });
      }
      return newMap;
    });
  };

  // Admin rejects a pending task
  const rejectTask = (taskId: string) => {
    setTaskStatuses(prev => {
      const newMap = new Map(prev);
      newMap.delete(taskId);
      return newMap;
    });
  };

  // Get count of pending tasks (checked by onboarding, waiting for admin)
  const getPendingTasksCount = () => {
    return Array.from(taskStatuses.values()).filter(status => status.isPending).length;
  };

  // Get count of completed tasks (confirmed by admin)
  const getCompletedTasksCount = () => {
    return Array.from(taskStatuses.values()).filter(status => status.isCompleted).length;
  };

  const value: RoleContextType = {
    role,
    setRole,
    taskStatuses,
    checkTask,
    uncheckTask,
    confirmTask,
    rejectTask,
    getPendingTasksCount,
    getCompletedTasksCount
  };

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
};

export const useRole = () => {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
};

