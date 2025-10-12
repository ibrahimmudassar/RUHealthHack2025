"use client";

import React from "react";
import { Autocomplete, AutocompleteItem, Button } from "@heroui/react";
import { Icon } from "@iconify/react";
import { frequentQuestions } from "../data/mock-data";
import { motion } from "framer-motion";

interface SearchBarProps {
  onSearch: (query: string) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  const [inputValue, setInputValue] = React.useState("");
  const [selectedKey, setSelectedKey] = React.useState<React.Key | null>(null);

  const handleSelectionChange = (key: React.Key) => {
    setSelectedKey(key);
    const selectedQuestion = frequentQuestions.find(q => q.key === key);
    if (selectedQuestion) {
      setInputValue(selectedQuestion.question);
      onSearch(selectedQuestion.question);
    }
  };

  const handleInputChange = (value: string) => {
    setInputValue(value);
    if (selectedKey) {
      setSelectedKey(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      onSearch(inputValue);
    }
  };

  return (
    <motion.div
      className="w-full"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <form onSubmit={handleSubmit} className="flex w-full">
        <Autocomplete
          className="w-full max-w-full"
          defaultItems={frequentQuestions}
          inputValue={inputValue}
          label="Search hospital knowledge"
          labelPlacement="outside"
          placeholder="e.g., What is the stroke protocol? How do I order a stat CT?"
          selectedKey={selectedKey}
          onInputChange={handleInputChange}
          onSelectionChange={handleSelectionChange}
          variant="bordered"
          size="lg"
          startContent={
            <Icon 
              icon="lucide:search" 
              className="text-default-400 text-lg" 
            />
          }
        >
          {(item) => (
            <AutocompleteItem key={item.key} textValue={item.question}>
              <div className="flex flex-col">
                <span className="text-sm">{item.question}</span>
                <span className="text-tiny text-default-400">
                  {item.category} • {item.frequency} searches
                </span>
              </div>
            </AutocompleteItem>
          )}
        </Autocomplete>
        <Button 
          type="submit" 
          color="primary" 
          className="ml-2"
          size="lg"
        >
          Search
        </Button>
      </form>
    </motion.div>
  );
};