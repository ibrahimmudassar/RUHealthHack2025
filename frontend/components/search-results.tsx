"use client";

import React from "react";
import { Card, CardBody, CardHeader, Divider, Spinner, Chip } from "@heroui/react";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";

interface SearchResultsProps {
  query: string;
  results: any[];
  isLoading: boolean;
}

export const SearchResults: React.FC<SearchResultsProps> = ({ 
  query, 
  results, 
  isLoading 
}) => {
  if (isLoading) {
    return (
      <Card>
        <CardBody className="flex items-center justify-center py-16">
          <div className="flex flex-col items-center">
            <Spinner size="lg" color="primary" />
            <p className="mt-4 text-default-600">Searching hospital knowledge base...</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (results.length === 0) {
    return (
      <Card>
        <CardBody className="p-6">
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Icon 
              icon="lucide:file-question" 
              className="h-12 w-12 text-default-300 mb-4" 
            />
            <h3 className="text-lg font-medium text-foreground mb-2">
              No results found
            </h3>
            <p className="text-default-500 max-w-md">
              We couldn't find any information matching your query. Try rephrasing your question or contact the knowledge base administrator.
            </p>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex gap-3 px-6 pt-6 pb-0">
          <div>
            <p className="text-sm text-default-500">Search results for</p>
            <h3 className="text-lg font-semibold">{query}</h3>
          </div>
        </CardHeader>
        <CardBody className="px-6 py-4">
          {results[0].isRAG && (
            <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-medium p-4 mb-4 border-2 border-primary/20">
              <div className="flex items-start">
                <div className="bg-primary rounded-full p-2 mr-3">
                  <Icon icon="lucide:brain-circuit" className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-medium">AI-Generated Answer</h4>
                    <Chip size="sm" color="primary" variant="flat">
                      RAG
                    </Chip>
                    {results[0].confidence && (
                      <Chip size="sm" variant="flat">
                        {Math.round(results[0].confidence * 100)}% confident
                      </Chip>
                    )}
                  </div>
                  <p className="text-default-700 whitespace-pre-wrap">{results[0].summary}</p>
                  <div className="mt-3 pt-3 border-t border-divider">
                    <div className="flex items-center text-xs text-default-500">
                      <Icon icon="lucide:book-open" className="h-3 w-3 mr-1" />
                      <span>Sources: {results[0].sources.join(", ")}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!results[0].isRAG && (
            <div className="bg-content2 rounded-medium p-4 mb-4">
              <div className="flex items-start">
                <div className="bg-primary/10 rounded-full p-2 mr-3">
                  <Icon icon="lucide:zap" className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h4 className="font-medium mb-1">AI Summary</h4>
                  <p className="text-default-700">{results[0].summary}</p>
                  <div className="mt-2 text-xs text-default-500">
                    Sources: {results[0].sources.join(", ")}
                  </div>
                </div>
              </div>
            </div>
          )}

          <Divider className="my-4" />

          <h4 className="font-medium mb-3">Detailed Information</h4>
          
          {results.map((result, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="mb-4 last:mb-0"
            >
              <div className="border border-default-200 rounded-medium p-4 hover:border-primary/50 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <h5 className="font-medium text-foreground">{result.title}</h5>
                  <span className="text-xs px-2 py-1 bg-default-100 rounded-full text-default-700">
                    {result.department}
                  </span>
                </div>
                <p className="text-default-700 mb-2">{result.content}</p>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center text-xs text-default-500">
                    <Icon icon="lucide:calendar" className="h-3 w-3 mr-1" />
                    <span>Last updated: {result.lastUpdated}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="flex items-center text-xs text-primary hover:underline">
                      <Icon icon="lucide:external-link" className="h-3 w-3 mr-1" />
                      View full protocol
                    </button>
                    <button className="flex items-center text-xs text-default-600 hover:text-primary transition-colors">
                      <Icon icon="lucide:bookmark" className="h-3 w-3 mr-1" />
                      Save
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </CardBody>
      </Card>
      
      <Card>
        <CardBody className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Icon icon="lucide:thumbs-up" className="h-4 w-4 text-default-500 mr-2" />
              <span className="text-sm text-default-600">Was this information helpful?</span>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1 text-xs bg-default-100 hover:bg-default-200 rounded-full transition-colors">
                Yes
              </button>
              <button className="px-3 py-1 text-xs bg-default-100 hover:bg-default-200 rounded-full transition-colors">
                No
              </button>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};