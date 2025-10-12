"use client";

import React from 'react';
import { 
  Card, 
  CardBody, 
  CardHeader,
  Accordion,
  AccordionItem,
  Input,
  Chip,
  Button
} from '@heroui/react';
import { Icon } from '@iconify/react';
import { motion } from 'framer-motion';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
}

export const HospitalFAQ: React.FC = () => {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');

  const faqs: FAQItem[] = [
    {
      id: '1',
      question: 'How do I upload medical documents to the system?',
      answer: 'Navigate to the Documents section and click the "Upload" button. You can drag and drop files or click to browse. Supported formats include PDF, DOCX, and images. The system will automatically process and index your documents for easy retrieval.',
      category: 'Documents',
      tags: ['upload', 'documents', 'pdf']
    },
    {
      id: '2',
      question: 'What is the Knowledge Base and how does it work?',
      answer: 'The Knowledge Base is an AI-powered system that allows you to search through all uploaded hospital documents, protocols, and guidelines. It uses advanced natural language processing to understand your questions and provide relevant answers with source citations.',
      category: 'Knowledge Base',
      tags: ['search', 'ai', 'knowledge']
    },
    {
      id: '3',
      question: 'How do I schedule a hospital event or meeting?',
      answer: 'Go to the Calendar section and click the "+" button. Fill in the event details including title, date, time, department, and type. You can also set notification reminders. The event will be visible to all relevant staff members.',
      category: 'Calendar',
      tags: ['calendar', 'events', 'scheduling']
    },
    {
      id: '4',
      question: 'Can I set notifications for upcoming events?',
      answer: 'Yes! When creating or viewing an event, you can set notifications to alert you 15 minutes, 30 minutes, 1 hour, 2 hours, or 1 day before the event. Notifications will appear in your dashboard and via email if configured.',
      category: 'Calendar',
      tags: ['notifications', 'reminders', 'alerts']
    },
    {
      id: '5',
      question: 'How secure is patient data in this system?',
      answer: 'All data is encrypted both in transit and at rest using industry-standard encryption protocols. The system is HIPAA compliant and follows strict access control policies. Only authorized personnel can access patient information based on their role and department.',
      category: 'Security',
      tags: ['security', 'hipaa', 'privacy']
    },
    {
      id: '6',
      question: 'What file formats are supported for document upload?',
      answer: 'The system supports PDF, DOCX, DOC, TXT, PNG, JPG, and JPEG files. Maximum file size is 50MB per document. For best results with text extraction, we recommend using PDF or DOCX formats.',
      category: 'Documents',
      tags: ['formats', 'upload', 'files']
    },
    {
      id: '7',
      question: 'How do I search for specific medical protocols?',
      answer: 'Use the Knowledge Base search feature. Simply type your question or keywords related to the protocol you need. The AI will search through all uploaded documents and provide relevant sections with direct links to the source documents.',
      category: 'Knowledge Base',
      tags: ['search', 'protocols', 'guidelines']
    },
    {
      id: '8',
      question: 'Can I export calendar events to my personal calendar?',
      answer: 'Yes, you can export events to Google Calendar, Outlook, or download them as ICS files. Click on any event and select the "Export" option from the menu. This allows you to sync hospital events with your personal schedule.',
      category: 'Calendar',
      tags: ['export', 'sync', 'integration']
    },
    {
      id: '9',
      question: 'Who can access different departments information?',
      answer: 'Access is role-based. Staff members can view information relevant to their assigned departments. Administrators have access to all departments. Doctors can access patient records within their specialty, while nurses have access to their assigned units.',
      category: 'Security',
      tags: ['access', 'permissions', 'roles']
    },
    {
      id: '10',
      question: 'How often is the system backed up?',
      answer: 'The system performs automatic backups every 4 hours and creates daily snapshots. All backups are stored in multiple geographically distributed locations. In case of any data loss, we can restore information from the most recent backup.',
      category: 'Technical',
      tags: ['backup', 'recovery', 'data']
    },
    {
      id: '11',
      question: 'What should I do if I find incorrect information?',
      answer: 'Click the "Report Issue" button next to the information or contact your department administrator. Provide details about the error and the correct information. The system maintains an audit trail of all corrections for quality assurance.',
      category: 'Support',
      tags: ['errors', 'corrections', 'support']
    },
    {
      id: '12',
      question: 'Can I collaborate with other staff members on documents?',
      answer: 'Yes, the system supports real-time collaboration. You can share documents with specific staff members or departments, add comments, and track changes. All collaborators will be notified of updates and modifications.',
      category: 'Documents',
      tags: ['collaboration', 'sharing', 'teamwork']
    }
  ];

  const categories = ['all', ...Array.from(new Set(faqs.map(faq => faq.category)))];

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = searchQuery === '' || 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Documents':
        return 'lucide:file-text';
      case 'Knowledge Base':
        return 'lucide:brain';
      case 'Calendar':
        return 'lucide:calendar';
      case 'Security':
        return 'lucide:shield';
      case 'Technical':
        return 'lucide:settings';
      case 'Support':
        return 'lucide:help-circle';
      default:
        return 'lucide:layers';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Documents':
        return 'primary';
      case 'Knowledge Base':
        return 'secondary';
      case 'Calendar':
        return 'success';
      case 'Security':
        return 'warning';
      case 'Technical':
        return 'danger';
      case 'Support':
        return 'default';
      default:
        return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-center mb-8"
      >
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Frequently Asked Questions
        </h2>
        <p className="text-default-600 max-w-2xl mx-auto">
          Find answers to common questions about using the hospital knowledge base system.
        </p>
      </motion.div>

      <Card>
        <CardHeader className="px-6 py-4">
          <div className="flex flex-col md:flex-row gap-4 w-full">
            <Input
              placeholder="Search questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              startContent={<Icon icon="lucide:search" className="h-4 w-4 text-default-400" />}
              endContent={
                searchQuery && (
                  <button onClick={() => setSearchQuery('')}>
                    <Icon icon="lucide:x" className="h-4 w-4 text-default-400 hover:text-default-600" />
                  </button>
                )
              }
              className="flex-1"
            />
          </div>
        </CardHeader>
      </Card>

      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
          <Chip
            key={category}
            variant={selectedCategory === category ? 'solid' : 'flat'}
            color={selectedCategory === category ? 'primary' : 'default'}
            className="cursor-pointer"
            onClick={() => setSelectedCategory(category)}
          >
            {category === 'all' ? 'All Categories' : category}
          </Chip>
        ))}
      </div>

      {filteredFAQs.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <Card>
            <CardBody className="p-4">
              <Accordion variant="splitted">
                {filteredFAQs.map((faq, index) => (
                  <AccordionItem
                    key={faq.id}
                    aria-label={faq.question}
                    title={
                      <div className="flex items-start gap-3">
                        <div className={`bg-${getCategoryColor(faq.category)}/10 rounded-full p-2 mt-1`}>
                          <Icon 
                            icon={getCategoryIcon(faq.category)} 
                            className={`h-4 w-4 text-${getCategoryColor(faq.category)}`}
                          />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-foreground text-left">
                            {faq.question}
                          </h4>
                          <div className="flex flex-wrap gap-1 mt-2">
                            <Chip 
                              size="sm" 
                              color={getCategoryColor(faq.category)}
                              variant="flat"
                            >
                              {faq.category}
                            </Chip>
                          </div>
                        </div>
                      </div>
                    }
                  >
                    <div className="pl-12 pr-4 pb-4">
                      <p className="text-default-600 leading-relaxed mb-3">
                        {faq.answer}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {faq.tags.map((tag) => (
                          <Chip 
                            key={tag} 
                            size="sm" 
                            variant="flat"
                            className="text-xs"
                          >
                            #{tag}
                          </Chip>
                        ))}
                      </div>
                    </div>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardBody>
          </Card>
        </motion.div>
      ) : (
        <Card>
          <CardBody className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <Icon 
                icon="lucide:search-x" 
                className="h-12 w-12 text-default-300 mb-4" 
              />
              <h4 className="text-lg font-medium text-foreground mb-2">
                No results found
              </h4>
              <p className="text-default-500 max-w-md mb-6">
                We couldn't find any questions matching your search. Try different keywords or browse all categories.
              </p>
              <Button 
                color="primary" 
                variant="flat"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
              >
                Clear Filters
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      <Card className="bg-primary/5">
        <CardBody className="p-6">
          <div className="flex items-start gap-4">
            <div className="bg-primary/10 rounded-full p-3">
              <Icon icon="lucide:message-circle-question" className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-medium text-foreground mb-2">
                Still have questions?
              </h4>
              <p className="text-default-600 mb-4">
                If you couldn't find the answer you're looking for, our support team is here to help.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button 
                  color="primary"
                  startContent={<Icon icon="lucide:mail" className="h-4 w-4" />}
                >
                  Contact Support
                </Button>
                <Button 
                  variant="flat"
                  startContent={<Icon icon="lucide:book-open" className="h-4 w-4" />}
                >
                  View Documentation
                </Button>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};