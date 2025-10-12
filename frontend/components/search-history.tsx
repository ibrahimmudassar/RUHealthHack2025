"use client";

import React from "react";
import { Card, CardBody, CardHeader } from "@heroui/react";
import { Icon } from "@iconify/react";
import { motion } from "framer-motion";

interface SearchHistoryProps {
  history: string[];
  onSelect: (query: string) => void;
}

export const SearchHistory: React.FC<SearchHistoryProps> = ({ history, onSelect }) => {
  if (history.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="px-4 pt-4 pb-0">
        <h3 className="text-md font-medium">Recent Searches</h3>
      </CardHeader>
      <CardBody className="px-4 py-2">
        <ul className="space-y-1">
          {history.map((query, index) => (
            <motion.li 
              key={index}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
            >
              <button
                onClick={() => onSelect(query)}
                className="w-full text-left px-2 py-1.5 rounded-sm text-sm hover:bg-default-100 transition-colors flex items-center"
              >
                <Icon 
                  icon="lucide:clock" 
                  className="h-3 w-3 text-default-400 mr-2 flex-shrink-0" 
                />
                <span className="truncate">{query}</span>
              </button>
            </motion.li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
};