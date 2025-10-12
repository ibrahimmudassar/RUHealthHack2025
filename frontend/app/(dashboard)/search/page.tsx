"use client";

import React from "react";
import { Card, CardBody, Divider, addToast } from "@heroui/react";
import { Icon } from "@iconify/react";
import { SearchBar } from "@/components/search-bar";
import { SearchResults } from "@/components/search-results";
import { mockSearch } from "@/utils/mock-search";
import { SearchHistory } from "@/components/search-history";
import { motion } from "framer-motion";
import { useData } from "@/contexts/DataContext";
import { getRAGService } from "@/utils/rag-service";

export default function Search() {
  const { searchInDocuments, uploadedDocuments } = useData();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [searchResults, setSearchResults] = React.useState<any[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const [searchHistory, setSearchHistory] = React.useState<string[]>([]);

  const handleSearch = async (query: string) => {
    if (!query.trim()) return;

    setIsSearching(true);
    setSearchQuery(query);

    try {
      const ragService = getRAGService();

      if (ragService.isAvailable() && uploadedDocuments.length > 0) {
        console.log("Using RAG search...");
        const ragResult = await ragService.search(query);

        if (ragResult.usedRAG) {
          const ragResults = [
            {
              title: "AI-Generated Answer",
              summary: ragResult.answer,
              content: ragResult.answer,
              department: "AI Assistant",
              lastUpdated: new Date().toLocaleDateString(),
              sources: ragResult.sources.map((s) => s.source),
              confidence: ragResult.confidence,
              isRAG: true,
            },
          ];

          const mockResults = await mockSearch(query);
          const uploadedResults = searchInDocuments(query);

          setSearchResults([...ragResults, ...uploadedResults, ...mockResults]);
        } else {
          const mockResults = await mockSearch(query);
          const uploadedResults = searchInDocuments(query);
          setSearchResults([...uploadedResults, ...mockResults]);
        }
      } else {
        const mockResults = await mockSearch(query);
        const uploadedResults = searchInDocuments(query);
        setSearchResults([...uploadedResults, ...mockResults]);
      }

      if (!searchHistory.includes(query)) {
        setSearchHistory((prev) => [query, ...prev].slice(0, 5));
      }
    } catch (error) {
      console.error("Search error:", error);
      addToast({
        title: "Search Error",
        description: "Unable to complete your search. Please try again.",
        severity: "danger",
      });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="text-center mb-8"
      >
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Find Hospital Protocols & Information
        </h2>
        <p className="text-default-600 max-w-2xl mx-auto">
          Ask any question about hospital workflows, protocols, or
          department-specific information. Our AI will find the most
          relevant answers for you.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <SearchBar onSearch={handleSearch} />
      </motion.div>

      <div className="mt-8 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          {searchQuery ? (
            <SearchResults
              query={searchQuery}
              results={searchResults}
              isLoading={isSearching}
            />
          ) : (
            <Card>
              <CardBody className="p-6">
                <div className="flex items-center justify-center py-8 text-center">
                  <div>
                    <Icon
                      icon="lucide:search"
                      className="mx-auto h-12 w-12 text-default-300 mb-4"
                    />
                    <h3 className="text-lg font-medium text-foreground mb-2">
                      Start your search
                    </h3>
                    <p className="text-default-500 max-w-md">
                      Enter a question about hospital protocols,
                      workflows, or department information to get started.
                    </p>
                  </div>
                </div>
              </CardBody>
            </Card>
          )}
        </motion.div>

        {searchHistory.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <SearchHistory
              history={searchHistory}
              onSelect={handleSearch}
            />
          </motion.div>
        )}
      </div>
    </>
  );
}
