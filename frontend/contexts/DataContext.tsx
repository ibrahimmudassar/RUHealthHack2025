"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ParsedData, ParsedQuestion, ParsedEvent } from '../utils/data-parser';
import { frequentQuestions as mockQuestions, hospitalDepartments, knowledgeSources } from '../data/mock-data';
import { mockEvents } from '../data/mock-events';
import { getRAGService } from '../utils/rag-service';

interface UploadedDocument {
  id: string;
  fileName: string;
  uploadDate: string;
  data: ParsedData;
}

interface DataContextType {
  uploadedDocuments: UploadedDocument[];
  allQuestions: ParsedQuestion[];
  allEvents: ParsedEvent[];
  allCategories: string[];
  allDepartments: string[];
  showMockData: boolean;
  setShowMockData: (show: boolean) => void;
  addDocument: (fileName: string, data: ParsedData) => void;
  removeDocument: (id: string) => void;
  clearAllDocuments: () => void;
  searchInDocuments: (query: string) => any[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const STORAGE_KEY = 'hospital-knowledge-base-documents';

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [uploadedDocuments, setUploadedDocuments] = useState<UploadedDocument[]>([]);
  const [showMockData, setShowMockData] = useState<boolean>(true);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setUploadedDocuments(parsed);
      }
    } catch (error) {
      console.error('Error loading documents from storage:', error);
    }
  }, []);

  // Save to localStorage whenever documents change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(uploadedDocuments));
    } catch (error) {
      console.error('Error saving documents to storage:', error);
    }
  }, [uploadedDocuments]);

  // Combine mock questions with uploaded questions
  const allQuestions = React.useMemo(() => {
    const uploaded = uploadedDocuments.flatMap(doc => doc.data.questions || []);
    
    // If there are uploaded documents and showMockData is false, only show uploaded
    if (!showMockData && uploadedDocuments.length > 0) {
      return uploaded;
    }
    
    // Convert mock questions to ParsedQuestion format
    const mock: ParsedQuestion[] = mockQuestions.map(q => ({
      key: q.key,
      question: q.question,
      category: q.category,
      frequency: q.frequency,
      answer: undefined
    }));
    
    return [...mock, ...uploaded];
  }, [uploadedDocuments, showMockData]);

  // Combine mock events with uploaded events
  const allEvents = React.useMemo(() => {
    const uploaded = uploadedDocuments.flatMap(doc => doc.data.events || []);
    
    // If there are uploaded documents and showMockData is false, only show uploaded
    if (!showMockData && uploadedDocuments.length > 0) {
      return uploaded;
    }
    
    return [...mockEvents, ...uploaded];
  }, [uploadedDocuments, showMockData]);

  // Combine all categories
  const allCategories = React.useMemo(() => {
    const uploaded = uploadedDocuments.flatMap(doc => doc.data.categories || []);
    const combined = new Set([...uploaded]);
    return Array.from(combined).sort();
  }, [uploadedDocuments]);

  // Combine all departments
  const allDepartments = React.useMemo(() => {
    const uploaded = uploadedDocuments.flatMap(doc => doc.data.departments || []);
    const combined = new Set([...hospitalDepartments, ...uploaded]);
    return Array.from(combined).sort();
  }, [uploadedDocuments]);

  // Add a new document
  const addDocument = (fileName: string, data: ParsedData) => {
    const newDoc: UploadedDocument = {
      id: `doc-${Date.now()}`,
      fileName,
      uploadDate: new Date().toISOString(),
      data
    };
    
    setUploadedDocuments(prev => {
      const updated = [...prev, newDoc];
      // Re-index for RAG
      indexDocumentsForRAG(updated);
      return updated;
    });
  };

  // Index documents for RAG when they change
  const indexDocumentsForRAG = async (docs: UploadedDocument[]) => {
    const ragService = getRAGService();
    
    const docsToIndex = docs.map(doc => {
      // Combine all content for RAG
      const content = [
        // Questions and answers
        ...doc.data.questions.map(q => `Q: ${q.question}\nA: ${q.answer || 'See protocol for details'}`),
        // Raw sections
        ...Object.entries(doc.data.rawSections || {}).map(([title, content]) => `${title}\n\n${content}`)
      ].join('\n\n---\n\n');

      return {
        content,
        source: doc.fileName,
        category: doc.data.categories?.[0] || 'General',
        metadata: {
          fileName: doc.fileName,
          timestamp: doc.uploadDate
        }
      };
    });

    try {
      await ragService.indexDocuments(docsToIndex);
      console.log(`Indexed ${docs.length} documents for RAG`);
    } catch (error) {
      console.error('Error indexing documents for RAG:', error);
    }
  };

  // Re-index when documents change
  useEffect(() => {
    if (uploadedDocuments.length > 0) {
      indexDocumentsForRAG(uploadedDocuments);
    }
  }, [uploadedDocuments.length]); // Only re-index when count changes

  // Remove a document
  const removeDocument = (id: string) => {
    setUploadedDocuments(prev => prev.filter(doc => doc.id !== id));
  };

  // Clear all documents
  const clearAllDocuments = () => {
    setUploadedDocuments([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  // Search in uploaded documents
  const searchInDocuments = (query: string): any[] => {
    const lowerQuery = query.toLowerCase();
    const results: any[] = [];

    uploadedDocuments.forEach(doc => {
      // Search in questions
      doc.data.questions?.forEach(question => {
        if (
          question.question.toLowerCase().includes(lowerQuery) ||
          question.answer?.toLowerCase().includes(lowerQuery) ||
          question.category.toLowerCase().includes(lowerQuery)
        ) {
          results.push({
            title: question.question,
            summary: question.answer?.substring(0, 200) || 'No answer available',
            content: question.answer || question.question,
            department: question.category,
            lastUpdated: new Date(doc.uploadDate).toLocaleDateString(),
            sources: [doc.fileName],
            sourceType: 'uploaded'
          });
        }
      });

      // Search in raw sections
      if (doc.data.rawSections) {
        Object.entries(doc.data.rawSections).forEach(([sectionTitle, sectionContent]) => {
          if (
            sectionTitle.toLowerCase().includes(lowerQuery) ||
            sectionContent.toLowerCase().includes(lowerQuery)
          ) {
            results.push({
              title: sectionTitle,
              summary: sectionContent.substring(0, 200) + '...',
              content: sectionContent,
              department: 'General Medicine',
              lastUpdated: new Date(doc.uploadDate).toLocaleDateString(),
              sources: [doc.fileName],
              sourceType: 'uploaded'
            });
          }
        });
      }
    });

    return results;
  };

  const value: DataContextType = {
    uploadedDocuments,
    allQuestions,
    allEvents,
    allCategories,
    allDepartments,
    showMockData,
    setShowMockData,
    addDocument,
    removeDocument,
    clearAllDocuments,
    searchInDocuments
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

