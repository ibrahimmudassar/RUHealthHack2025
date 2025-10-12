/**
 * Enhanced parser that extracts comprehensive data from medical documents
 */

export interface ParsedQuestion {
  key: string;
  question: string;
  category: string;
  frequency: number;
  answer?: string;
}

export interface ParsedEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  department: string;
  description: string;
  type: 'rounds' | 'meeting' | 'training' | 'procedure';
  notifyBefore: number;
}

export interface ParsedData {
  questions: ParsedQuestion[];
  categories: string[];
  departments: string[];
  events: ParsedEvent[];
  rawSections: { [key: string]: string };
}

/**
 * Main parser function that processes document text
 */
export function parseDocumentText(text: string, html: string): ParsedData {
  const questions: ParsedQuestion[] = [];
  const categories = new Set<string>();
  const departments = new Set<string>();
  const events: ParsedEvent[] = [];
  const rawSections: { [key: string]: string } = {};

  console.log('Starting comprehensive document parsing...');
  console.log(`Document length: ${text.length} characters`);

  // Extract all sections
  const sections = extractSections(text);
  console.log(`Extracted ${Object.keys(sections).length} sections`);

  // Parse each section comprehensively
  for (const [sectionTitle, sectionContent] of Object.entries(sections)) {
    rawSections[sectionTitle] = sectionContent;
    
    // Extract department from section title
    const dept = extractDepartment(sectionTitle);
    if (dept) departments.add(dept);
    
    // Infer category from section title
    const category = inferCategory(sectionTitle);
    categories.add(category);
    
    // Create a question for each major section
    if (sectionContent.length > 50) {
      questions.push({
        key: generateKey(sectionTitle),
        question: `What are the guidelines for ${sectionTitle}?`,
        category,
        frequency: 50,
        answer: sectionContent.substring(0, 500) // First 500 chars
      });
    }
    
    // Extract numbered/bulleted items as individual questions
    const items = extractListItems(sectionContent);
    items.forEach((item, idx) => {
      if (item.length > 20) {
        questions.push({
          key: generateKey(`${sectionTitle}-item-${idx}`),
          question: `${sectionTitle}: ${item.substring(0, 100)}?`,
          category,
          frequency: 30,
          answer: item
        });
      }
    });
    
    // Look for events/schedules
    const sectionEvents = extractEventsFromText(sectionContent, sectionTitle, category);
    events.push(...sectionEvents);
  }

  // Extract procedures and protocols as questions
  const procedures = extractProcedures(text);
  procedures.forEach(proc => {
    questions.push(proc);
    categories.add(proc.category);
  });

  // Extract all contact information and consult procedures
  const consultQuestions = extractConsultProcedures(text);
  questions.push(...consultQuestions);
  consultQuestions.forEach(q => categories.add(q.category));

  // Extract time-based information
  const timeBasedInfo = extractTimeBasedInfo(text);
  questions.push(...timeBasedInfo);
  timeBasedInfo.forEach(q => categories.add(q.category));

  console.log(`Parsing complete:`);
  console.log(`- ${questions.length} questions extracted`);
  console.log(`- ${events.length} events extracted`);
  console.log(`- ${categories.size} categories found`);
  console.log(`- ${departments.size} departments found`);

  return {
    questions,
    categories: Array.from(categories).sort(),
    departments: Array.from(departments).sort(),
    events,
    rawSections
  };
}

/**
 * Extracts sections from document - improved to catch more sections
 */
function extractSections(text: string): { [key: string]: string } {
  const sections: { [key: string]: string } = {};
  const lines = text.split('\n');
  let currentSection = 'General Information';
  let currentContent: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();
    
    // Skip empty lines
    if (trimmedLine.length === 0) continue;
    
    // Detect headers with multiple patterns
    const isHeader = 
      /^[A-Z\s]{15,}$/.test(trimmedLine) || // All caps line
      /^\d+\.\s+[A-Z]/.test(trimmedLine) || // 1. Title
      /^[IVX]+\.\s+[A-Z]/.test(trimmedLine) || // I. Title
      /^[A-Z][a-z]+\s*:/.test(trimmedLine) || // Title:
      trimmedLine.endsWith(':') && trimmedLine.length < 80 || // Short line ending with :
      /^#{1,6}\s/.test(trimmedLine); // Markdown headers
    
    if (isHeader) {
      // Save previous section
      if (currentContent.length > 0) {
        sections[currentSection] = currentContent.join('\n').trim();
      }
      
      // Start new section
      currentSection = trimmedLine.replace(/^#+\s*/, '').replace(/:$/, '').trim();
      currentContent = [];
    } else {
      currentContent.push(line);
    }
  }
  
  // Save last section
  if (currentContent.length > 0) {
    sections[currentSection] = currentContent.join('\n').trim();
  }
  
  return sections;
}

/**
 * Extract list items (numbered or bulleted)
 */
function extractListItems(text: string): string[] {
  const items: string[] = [];
  const lines = text.split('\n');
  
  for (const line of lines) {
    const trimmed = line.trim();
    // Match numbered (1., 2., etc.) or bulleted (-, •, *, etc.) items
    const match = trimmed.match(/^(?:\d+\.|-|•|\*|–|→)\s+(.+)$/);
    if (match && match[1].length > 20) {
      items.push(match[1]);
    }
  }
  
  return items;
}

/**
 * Extract events from text with flexible date/time detection
 */
function extractEventsFromText(text: string, title: string, category: string): ParsedEvent[] {
  const events: ParsedEvent[] = [];
  const lines = text.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Look for time patterns (more flexible)
    const timePatterns = [
      /(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)/gi,
      /(\d{1,2}):(\d{2})/g,
      /(\d{4})\s*hrs?/gi,
      /(midnight|noon|morning|afternoon|evening)/gi
    ];
    
    for (const pattern of timePatterns) {
      const matches = line.matchAll(pattern);
      for (const match of matches) {
        let time = match[0];
        // Normalize time format
        if (match[1] && match[2]) {
          time = `${match[1].padStart(2, '0')}:${match[2]}`;
        } else if (/^\d{4}/.test(time)) {
          const hours = time.substring(0, 2);
          const mins = time.substring(2, 4);
          time = `${hours}:${mins}`;
        } else if (time.toLowerCase().includes('midnight')) {
          time = '00:00';
        } else if (time.toLowerCase().includes('noon')) {
          time = '12:00';
        } else {
          continue;
        }
        
        // Create event
        const eventTitle = line.replace(match[0], '').trim().substring(0, 100) || title;
        events.push({
          id: `event-${Date.now()}-${Math.random()}`,
          title: eventTitle,
          date: new Date().toISOString().split('T')[0], // Default to today
          time,
          department: category,
          description: line.trim(),
          type: inferEventType(line),
          notifyBefore: 30
        });
        
        break; // Only one event per line
      }
    }
  }
  
  return events;
}

/**
 * Extract procedures and protocols
 */
function extractProcedures(text: string): ParsedQuestion[] {
  const procedures: ParsedQuestion[] = [];
  const lines = text.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Look for procedure indicators
    if (
      line.toLowerCase().includes('procedure') ||
      line.toLowerCase().includes('protocol') ||
      line.toLowerCase().includes('how to') ||
      line.toLowerCase().includes('steps') ||
      line.toLowerCase().includes('process')
    ) {
      const category = inferCategoryFromQuestion(line);
      const answer: string[] = [];
      
      // Collect next few lines as the answer
      for (let j = i + 1; j < Math.min(i + 10, lines.length); j++) {
        const nextLine = lines[j].trim();
        if (nextLine.length > 0 && !isHeaderLine(nextLine)) {
          answer.push(nextLine);
        } else if (answer.length > 0) {
          break;
        }
      }
      
      if (answer.length > 0) {
        procedures.push({
          key: generateKey(line),
          question: line.endsWith('?') ? line : `${line}?`,
          category,
          frequency: 75,
          answer: answer.join(' ').substring(0, 1000)
        });
      }
    }
  }
  
  return procedures;
}

/**
 * Extract consult procedures and contact information
 */
function extractConsultProcedures(text: string): ParsedQuestion[] {
  const questions: ParsedQuestion[] = [];
  const lines = text.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Look for consult/contact patterns
    if (
      line.toLowerCase().includes('consult') ||
      line.toLowerCase().includes('call') ||
      line.toLowerCase().includes('contact') ||
      line.toLowerCase().includes('phone') ||
      /\d{3}[-.]?\d{3}[-.]?\d{4}/.test(line) // Phone number pattern
    ) {
      const category = extractDepartment(line) || 'Consults';
      const answer: string[] = [line];
      
      // Get context from surrounding lines
      for (let j = Math.max(0, i - 2); j < Math.min(i + 5, lines.length); j++) {
        if (j !== i) {
          const contextLine = lines[j].trim();
          if (contextLine.length > 0) {
            answer.push(contextLine);
          }
        }
      }
      
      questions.push({
        key: generateKey(line),
        question: `How do I ${line.toLowerCase()}?`,
        category,
        frequency: 60,
        answer: answer.join(' ').substring(0, 1000)
      });
    }
  }
  
  return questions;
}

/**
 * Extract time-based information (hours, schedules, etc.)
 */
function extractTimeBasedInfo(text: string): ParsedQuestion[] {
  const questions: ParsedQuestion[] = [];
  const lines = text.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    if (
      line.toLowerCase().includes('hours') ||
      line.toLowerCase().includes('schedule') ||
      line.toLowerCase().includes('timing') ||
      line.toLowerCase().includes('when')
    ) {
      const category = inferCategoryFromQuestion(line);
      const answer: string[] = [line];
      
      // Get next few lines
      for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
        const nextLine = lines[j].trim();
        if (nextLine.length > 0) {
          answer.push(nextLine);
        }
      }
      
      questions.push({
        key: generateKey(line),
        question: line.endsWith('?') ? line : `${line}?`,
        category,
        frequency: 55,
        answer: answer.join(' ').substring(0, 1000)
      });
    }
  }
  
  return questions;
}

/**
 * Infers category from section title or content
 */
function inferCategory(title: string): string {
  const lowerTitle = title.toLowerCase();
  
  const categoryMap: { [key: string]: string } = {
    'admit': 'Admissions',
    'admission': 'Admissions',
    'discharge': 'Discharge',
    'round': 'Rounding',
    'emergency': 'Emergency Medicine',
    'cardiac': 'Cardiology',
    'heart': 'Cardiology',
    'neuro': 'Neurology',
    'brain': 'Neurology',
    'stroke': 'Neurology',
    'surgery': 'Surgery',
    'surgical': 'Surgery',
    'medicine': 'General Medicine',
    'internal': 'Internal Medicine',
    'protocol': 'Clinical Protocols',
    'procedure': 'Procedures',
    'medication': 'Pharmacy',
    'drug': 'Pharmacy',
    'lab': 'Laboratory',
    'test': 'Laboratory',
    'imaging': 'Radiology',
    'radiology': 'Radiology',
    'ct': 'Radiology',
    'mri': 'Radiology',
    'xray': 'Radiology',
    'x-ray': 'Radiology',
    'consult': 'Consults',
    'referral': 'Consults',
    'nursing': 'Nursing',
    'nurse': 'Nursing',
    'icu': 'Critical Care',
    'intensive': 'Critical Care',
    'critical': 'Critical Care',
    'pediatric': 'Pediatrics',
    'child': 'Pediatrics',
    'ob': 'Obstetrics',
    'gyn': 'Gynecology',
    'hospitalist': 'Hospital Medicine'
  };
  
  for (const [keyword, category] of Object.entries(categoryMap)) {
    if (lowerTitle.includes(keyword)) {
      return category;
    }
  }
  
  return 'General Medicine';
}

/**
 * Infers category from question text
 */
function inferCategoryFromQuestion(question: string): string {
  return inferCategory(question);
}

/**
 * Extracts department name from text
 */
function extractDepartment(text: string): string | null {
  const commonDepts = [
    'Emergency Medicine', 'Emergency Department', 'ED', 'ER',
    'Critical Care', 'ICU', 'Intensive Care',
    'Cardiology', 'Cardiac',
    'Neurology', 'Neuro',
    'Surgery', 'Surgical',
    'Pediatrics', 'Peds',
    'Obstetrics', 'OB',
    'Gynecology', 'GYN',
    'Radiology', 'Imaging',
    'Internal Medicine', 'Medicine',
    'Family Medicine',
    'Hospitalist', 'Hospital Medicine',
    'Pharmacy',
    'Laboratory', 'Lab',
    'Nursing',
    'Oncology', 'Cancer',
    'Orthopedics', 'Ortho',
    'Psychiatry', 'Psych',
    'Anesthesiology',
    'Pathology'
  ];
  
  const lowerText = text.toLowerCase();
  for (const dept of commonDepts) {
    if (lowerText.includes(dept.toLowerCase())) {
      // Return the standard form
      if (dept === 'ED' || dept === 'ER') return 'Emergency Medicine';
      if (dept === 'ICU') return 'Critical Care';
      if (dept === 'Peds') return 'Pediatrics';
      if (dept === 'OB') return 'Obstetrics';
      if (dept === 'GYN') return 'Gynecology';
      if (dept === 'Lab') return 'Laboratory';
      if (dept === 'Ortho') return 'Orthopedics';
      if (dept === 'Psych') return 'Psychiatry';
      if (dept === 'Neuro') return 'Neurology';
      if (dept === 'Cardiac') return 'Cardiology';
      if (dept === 'Surgical') return 'Surgery';
      if (dept === 'Medicine' || dept === 'Hospitalist' || dept === 'Hospital Medicine') return 'Hospital Medicine';
      return dept;
    }
  }
  
  return null;
}

/**
 * Checks if a line is a header
 */
function isHeaderLine(line: string): boolean {
  const headerKeywords = [
    'protocol', 'guideline', 'procedure', 'admission', 'discharge',
    'rounding', 'management', 'assessment', 'treatment', 'criteria',
    'requirements', 'checklist', 'workflow', 'process', 'overview',
    'consult', 'contact', 'schedule', 'hours', 'important'
  ];
  
  const lowerLine = line.toLowerCase();
  const hasKeyword = headerKeywords.some(keyword => lowerLine.includes(keyword));
  const isShort = line.length < 100;
  const endsWithColon = line.trim().endsWith(':');
  
  return (hasKeyword && isShort) || endsWithColon;
}

/**
 * Infers event type from text
 */
function inferEventType(text: string): 'rounds' | 'meeting' | 'training' | 'procedure' {
  const lowerText = text.toLowerCase();
  
  if (/round/i.test(lowerText)) return 'rounds';
  if (/training|education|lecture|class/i.test(lowerText)) return 'training';
  if (/meeting|huddle|conference|discussion/i.test(lowerText)) return 'meeting';
  
  return 'procedure';
}

/**
 * Generates a unique key from text
 */
function generateKey(text: string, index?: number): string {
  const clean = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '-')
    .substring(0, 50);
  
  const timestamp = Date.now().toString().slice(-6);
  return index !== undefined ? `${clean}-${index}-${timestamp}` : `${clean}-${timestamp}`;
}
