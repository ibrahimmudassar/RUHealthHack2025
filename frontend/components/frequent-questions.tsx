"use client";

import React from "react";
import { Card, CardBody, CardHeader, Chip } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useData } from "../contexts/DataContext";
import { motion } from "framer-motion";

interface FrequentQuestionsProps {
  onSelect: (query: string) => void;
}

export const FrequentQuestions: React.FC<FrequentQuestionsProps> = ({ onSelect }) => {
  const { allQuestions, uploadedDocuments } = useData();
  
  // Group questions by category
  const questionsByCategory = React.useMemo(() => {
    const grouped: Record<string, typeof allQuestions> = {};
    
    allQuestions.forEach(question => {
      if (!grouped[question.category]) {
        grouped[question.category] = [];
      }
      grouped[question.category].push(question);
    });
    
    // Sort each category by frequency
    Object.keys(grouped).forEach(category => {
      grouped[category].sort((a, b) => b.frequency - a.frequency);
    });
    
    return grouped;
  }, [allQuestions]);

  return (
    <Card>
      <CardHeader className="px-4 pt-4 pb-0 flex justify-between items-center">
        <h3 className="text-md font-medium">Frequently Asked Questions</h3>
        {uploadedDocuments.length > 0 && (
          <Chip size="sm" color="success" variant="flat">
            {allQuestions.length} total
          </Chip>
        )}
      </CardHeader>
      <CardBody className="px-4 py-2 overflow-hidden">
        {Object.entries(questionsByCategory).map(([category, questions], categoryIndex) => (
          <motion.div 
            key={category}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: categoryIndex * 0.1 }}
            className="mb-3 last:mb-0"
          >
            <h4 className="text-xs font-medium text-default-500 uppercase tracking-wide mb-1">
              {category}
            </h4>
            <ul className="space-y-1">
              {questions.slice(0, 3).map((question, index) => (
                <motion.li 
                  key={question.key}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: (categoryIndex * 0.1) + (index * 0.05) }}
                >
                  <button
                    onClick={() => onSelect(question.question)}
                    className="w-full text-left px-2 py-1.5 rounded-sm text-sm hover:bg-default-100 transition-colors flex items-center"
                  >
                    <Icon 
                      icon="lucide:search" 
                      className="h-3 w-3 text-default-400 mr-2 flex-shrink-0" 
                    />
                    <span className="truncate">{question.question}</span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        ))}
      </CardBody>
    </Card>
  );
};