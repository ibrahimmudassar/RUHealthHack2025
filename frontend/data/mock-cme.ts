// Mock data for CME (Continuing Medical Education) deadlines
export interface CMEDeadline {
  id: string;
  title: string;
  description: string;
  category: string;
  credits: number;
  deadline: string;
  priority: 'high' | 'medium' | 'low';
  isCompleted: boolean;
  completedDate?: string;
}

export const mockCMEDeadlines: CMEDeadline[] = [
  {
    id: "cme-1",
    title: "Annual ACLS Recertification",
    description: "Complete Advanced Cardiac Life Support recertification course. Required for all physicians working in acute care settings.",
    category: "Certification",
    credits: 8,
    deadline: "2026-01-15",
    priority: 'high',
    isCompleted: false
  },
  {
    id: "cme-2",
    title: "Pain Management Updates",
    description: "Complete the latest pain management and opioid prescribing guidelines course.",
    category: "Clinical",
    credits: 4,
    deadline: "2026-02-01",
    priority: 'medium',
    isCompleted: false
  },
  {
    id: "cme-3",
    title: "Cultural Competency Training",
    description: "Mandatory annual training on cultural competency and health equity.",
    category: "Professional Development",
    credits: 2,
    deadline: "2026-02-15",
    priority: 'medium',
    isCompleted: false
  },
  {
    id: "cme-4",
    title: "Infection Control Update",
    description: "Annual infection control and prevention training including latest CDC guidelines.",
    category: "Safety",
    credits: 3,
    deadline: "2026-03-01",
    priority: 'high',
    isCompleted: false
  },
  {
    id: "cme-5",
    title: "Medical Ethics Seminar",
    description: "Attend the quarterly medical ethics seminar covering recent cases and ethical dilemmas.",
    category: "Ethics",
    credits: 5,
    deadline: "2026-03-20",
    priority: 'low',
    isCompleted: false
  },
  {
    id: "cme-6",
    title: "Annual License Renewal",
    description: "Submit documentation for annual medical license renewal. Ensure all required CME credits are completed.",
    category: "Licensing",
    credits: 0,
    deadline: "2026-04-01",
    priority: 'high',
    isCompleted: false
  },
  {
    id: "cme-7",
    title: "EHR System Updates",
    description: "Complete training on new EHR system features and documentation requirements.",
    category: "Technology",
    credits: 3,
    deadline: "2026-04-15",
    priority: 'medium',
    isCompleted: false
  }
];

