// Mock data for onboarding tasks
export const mockOnboardingTasks = [
  {
    id: "task-1",
    title: "Complete HIPAA Training",
    description: "Complete the mandatory HIPAA compliance training module in the learning management system. This training covers patient privacy regulations, security practices, and proper handling of protected health information (PHI).",
    priority: "high",
    category: "Compliance",
    isChecked: true,
    isApproved: true,
    dueDate: "2024-06-20"
  },
  {
    id: "task-2",
    title: "Submit Medical License",
    description: "Upload a copy of your current medical license to the credentials portal. Ensure that the license is not expired and is clearly legible.",
    priority: "high",
    category: "Credentials",
    isChecked: true,
    isApproved: true,
    dueDate: "2024-06-15"
  },
  {
    id: "task-3",
    title: "Complete EHR Training",
    description: "Complete the Electronic Health Record system training. This includes modules on patient documentation, order entry, and medication reconciliation.",
    priority: "high",
    category: "Training",
    isChecked: true,
    isApproved: false,
    dueDate: "2024-06-25"
  },
  {
    id: "task-4",
    title: "Obtain Hospital Badge",
    description: "Visit the security office to have your photo taken and receive your hospital identification badge. Bring a government-issued photo ID.",
    priority: "medium",
    category: "Administrative",
    isChecked: false,
    isApproved: false,
    dueDate: "2024-06-30"
  },
  {
    id: "task-5",
    title: "Complete BLS Certification",
    description: "Provide documentation of current Basic Life Support (BLS) certification or complete the hospital-provided BLS course.",
    priority: "medium",
    category: "Credentials",
    isChecked: false,
    isApproved: false,
    dueDate: "2024-07-05"
  },
  {
    id: "task-6",
    title: "Attend Department Orientation",
    description: "Attend the department-specific orientation session. This will cover department policies, workflows, and introductions to key staff members.",
    priority: "medium",
    category: "Orientation",
    isChecked: false,
    isApproved: false,
    dueDate: "2024-07-10"
  },
  {
    id: "task-7",
    title: "Set Up Direct Deposit",
    description: "Complete the direct deposit form in the HR portal to ensure timely payment of wages.",
    priority: "low",
    category: "Administrative",
    isChecked: false,
    isApproved: false,
    dueDate: "2024-07-15"
  },
  {
    id: "task-8",
    title: "Review Hospital Policies",
    description: "Review the hospital policy manual, with special attention to code response procedures, infection control, and patient safety protocols.",
    priority: "low",
    category: "Orientation",
    isChecked: false,
    isApproved: false,
    dueDate: "2024-07-20"
  },
  {
    id: "task-9",
    title: "Complete Parking Registration",
    description: "Register your vehicle with security to obtain parking access and credentials.",
    priority: "low",
    category: "Administrative",
    isChecked: false,
    isApproved: false,
    dueDate: "2024-07-25"
  }
] as const;
