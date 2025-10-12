export interface PhysicianTaskProgress {
  taskId: string;
  isCompleted: boolean;
  completedAt?: string;
}

export interface Physician {
  id: string;
  name: string;
  department: string;
  email: string;
  startDate: string;
  avatar?: string;
  taskProgress: PhysicianTaskProgress[];
}

export const mockPhysicians: Physician[] = [
  {
    id: "phys-1",
    name: "Dr. Sarah Chen",
    department: "Cardiology",
    email: "sarah.chen@hospital.com",
    startDate: "2025-10-01",
    taskProgress: [
      { taskId: "task-1", isCompleted: true, completedAt: "2025-10-14" },
      { taskId: "task-2", isCompleted: true, completedAt: "2025-10-18" },
      { taskId: "task-3", isCompleted: true, completedAt: "2025-10-22" },
      { taskId: "task-4", isCompleted: true, completedAt: "2025-10-28" },
      { taskId: "task-5", isCompleted: true, completedAt: "2025-11-05" },
      { taskId: "task-6", isCompleted: false },
      { taskId: "task-7", isCompleted: false },
      { taskId: "task-8", isCompleted: false },
      { taskId: "task-9", isCompleted: false },
    ]
  },
  {
    id: "phys-2",
    name: "Dr. Michael Rodriguez",
    department: "Emergency Medicine",
    email: "michael.rodriguez@hospital.com",
    startDate: "2025-10-05",
    taskProgress: [
      { taskId: "task-1", isCompleted: true, completedAt: "2025-10-14" },
      { taskId: "task-2", isCompleted: true, completedAt: "2025-10-18" },
      { taskId: "task-3", isCompleted: true, completedAt: "2025-10-22" },
      { taskId: "task-4", isCompleted: false },
      { taskId: "task-5", isCompleted: false },
      { taskId: "task-6", isCompleted: false },
      { taskId: "task-7", isCompleted: false },
      { taskId: "task-8", isCompleted: false },
      { taskId: "task-9", isCompleted: false },
    ]
  },
  {
    id: "phys-3",
    name: "Dr. Emily Johnson",
    department: "Pediatrics",
    email: "emily.johnson@hospital.com",
    startDate: "2025-10-10",
    taskProgress: [
      { taskId: "task-1", isCompleted: true, completedAt: "2025-10-14" },
      { taskId: "task-2", isCompleted: true, completedAt: "2025-10-18" },
      { taskId: "task-3", isCompleted: true, completedAt: "2025-10-22" },
      { taskId: "task-4", isCompleted: true, completedAt: "2025-10-28" },
      { taskId: "task-5", isCompleted: true, completedAt: "2025-11-05" },
      { taskId: "task-6", isCompleted: true, completedAt: "2025-11-12" },
      { taskId: "task-7", isCompleted: true, completedAt: "2025-11-20" },
      { taskId: "task-8", isCompleted: false },
      { taskId: "task-9", isCompleted: false },
    ]
  },
  {
    id: "phys-4",
    name: "Dr. James Wilson",
    department: "Surgery",
    email: "james.wilson@hospital.com",
    startDate: "2025-09-15",
    taskProgress: [
      { taskId: "task-1", isCompleted: true, completedAt: "2025-10-14" },
      { taskId: "task-2", isCompleted: true, completedAt: "2025-10-18" },
      { taskId: "task-3", isCompleted: true, completedAt: "2025-10-22" },
      { taskId: "task-4", isCompleted: true, completedAt: "2025-10-28" },
      { taskId: "task-5", isCompleted: true, completedAt: "2025-11-05" },
      { taskId: "task-6", isCompleted: true, completedAt: "2025-11-12" },
      { taskId: "task-7", isCompleted: true, completedAt: "2025-11-20" },
      { taskId: "task-8", isCompleted: true, completedAt: "2025-11-28" },
      { taskId: "task-9", isCompleted: true, completedAt: "2025-12-10" },
    ]
  },
  {
    id: "phys-5",
    name: "Dr. Aisha Patel",
    department: "Internal Medicine",
    email: "aisha.patel@hospital.com",
    startDate: "2025-10-12",
    taskProgress: [
      { taskId: "task-1", isCompleted: true, completedAt: "2025-10-14" },
      { taskId: "task-2", isCompleted: false },
      { taskId: "task-3", isCompleted: false },
      { taskId: "task-4", isCompleted: false },
      { taskId: "task-5", isCompleted: false },
      { taskId: "task-6", isCompleted: false },
      { taskId: "task-7", isCompleted: false },
      { taskId: "task-8", isCompleted: false },
      { taskId: "task-9", isCompleted: false },
    ]
  },
  {
    id: "phys-6",
    name: "Dr. David Kim",
    department: "Neurology",
    email: "david.kim@hospital.com",
    startDate: "2025-10-08",
    taskProgress: [
      { taskId: "task-1", isCompleted: true, completedAt: "2025-10-14" },
      { taskId: "task-2", isCompleted: true, completedAt: "2025-10-18" },
      { taskId: "task-3", isCompleted: true, completedAt: "2025-10-22" },
      { taskId: "task-4", isCompleted: true, completedAt: "2025-10-28" },
      { taskId: "task-5", isCompleted: true, completedAt: "2025-11-05" },
      { taskId: "task-6", isCompleted: true, completedAt: "2025-11-12" },
      { taskId: "task-7", isCompleted: false },
      { taskId: "task-8", isCompleted: false },
      { taskId: "task-9", isCompleted: false },
    ]
  },
];

export const getPhysicianProgress = (physician: Physician): number => {
  const completed = physician.taskProgress.filter(t => t.isCompleted).length;
  const total = physician.taskProgress.length;
  return Math.round((completed / total) * 100);
};

export const getPhysiciansByProgressRange = (min: number, max: number): Physician[] => {
  return mockPhysicians.filter(physician => {
    const progress = getPhysicianProgress(physician);
    return progress >= min && progress <= max;
  });
};

