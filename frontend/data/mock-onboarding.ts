// Mock data for onboarding tasks
export const mockOnboardingTasks = [
  {
    id: "task-1",
    title: "Submit Medical License",
    description: "Upload a copy of your current medical license to the credentials portal. Ensure that the license is not expired and is clearly legible.",
    estimatedTime: 5, // minutes
    category: "Credentials",
    isChecked: true,
    isApproved: true,
    dueDate: "2025-10-14"
  },
  {
    id: "task-2",
    title: "Set Up Direct Deposit",
    description: "Complete the direct deposit form in the HR portal to ensure timely payment of wages.",
    estimatedTime: 10, // minutes
    category: "Administrative",
    isChecked: false,
    isApproved: false,
    dueDate: "2025-10-18"
  },
  {
    id: "task-3",
    title: "Complete Parking Registration",
    description: "Register your vehicle with security to obtain parking access and credentials.",
    estimatedTime: 15, // minutes
    category: "Administrative",
    isChecked: false,
    isApproved: false,
    dueDate: "2025-10-22"
  },
  {
    id: "task-4",
    title: "Obtain Hospital Badge",
    description: "Visit the security office to have your photo taken and receive your hospital identification badge. Bring a government-issued photo ID.",
    estimatedTime: 20, // minutes
    category: "Administrative",
    isChecked: false,
    isApproved: false,
    dueDate: "2025-10-28"
  },
  {
    id: "task-5",
    title: "Complete HIPAA Training",
    description: "Complete the mandatory HIPAA compliance training module in the learning management system. This training covers patient privacy regulations, security practices, and proper handling of protected health information (PHI).",
    estimatedTime: 45, // minutes
    category: "Compliance",
    isChecked: true,
    isApproved: true,
    dueDate: "2025-11-05"
  },
  {
    id: "task-6",
    title: "Review Hospital Policies",
    description: "Review the hospital policy manual, with special attention to code response procedures, infection control, and patient safety protocols.",
    estimatedTime: 60, // minutes
    category: "Orientation",
    isChecked: false,
    isApproved: false,
    dueDate: "2025-11-12"
  },
  {
    id: "task-7",
    title: "Complete EHR Training",
    description: "Complete the Electronic Health Record system training. This includes modules on patient documentation, order entry, and medication reconciliation.",
    estimatedTime: 120, // minutes (2 hours)
    category: "Training",
    isChecked: true,
    isApproved: false,
    dueDate: "2025-11-20"
  },
  {
    id: "task-8",
    title: "Attend Department Orientation",
    description: "Attend the department-specific orientation session. This will cover department policies, workflows, and introductions to key staff members.",
    estimatedTime: 180, // minutes (3 hours)
    category: "Orientation",
    isChecked: false,
    isApproved: false,
    dueDate: "2025-11-28"
  },
  {
    id: "task-9",
    title: "Complete BLS Certification",
    description: "Provide documentation of current Basic Life Support (BLS) certification or complete the hospital-provided BLS course.",
    estimatedTime: 240, // minutes (4 hours)
    category: "Credentials",
    isChecked: false,
    isApproved: false,
    dueDate: "2025-12-10"
  }
] as const;
