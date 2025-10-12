"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card, CardBody, CardFooter, Button, Chip } from "@heroui/react";
import { Icon } from "@iconify/react";
import { SearchResult } from "../data/mock-data";

interface ResultCardProps {
  result: SearchResult;
}

export const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  const [expanded, setExpanded] = React.useState(false);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "protocol":
        return "lucide:clipboard-list";
      case "workflow":
        return "lucide:git-branch";
      case "medication":
        return "lucide:pill";
      case "equipment":
        return "lucide:stethoscope";
      case "contact":
        return "lucide:users";
      default:
        return "lucide:file-text";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "protocol":
        return "primary";
      case "workflow":
        return "secondary";
      case "medication":
        return "success";
      case "equipment":
        return "warning";
      case "contact":
        return "danger";
      default:
        return "default";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="w-full">
        <CardBody>
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-medium bg-default-100">
              <Icon 
                icon={getCategoryIcon(result.category)} 
                className={`text-xl text-${getCategoryColor(result.category)}`} 
              />
            </div>
            <div className="flex-grow">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-medium font-semibold">{result.title}</h3>
                <Chip 
                  size="sm" 
                  color={getCategoryColor(result.category) as any}
                  variant="flat"
                >
                  {result.category.charAt(0).toUpperCase() + result.category.slice(1)}
                </Chip>
              </div>
              <div className="text-small text-default-600">
                {expanded ? result.content : `${result.content.substring(0, 150)}${result.content.length > 150 ? '...' : ''}`}
              </div>
              {result.content.length > 150 && (
                <Button 
                  variant="light" 
                  size="sm" 
                  className="mt-2 p-0" 
                  onPress={() => setExpanded(!expanded)}
                >
                  {expanded ? "Show less" : "Show more"}
                </Button>
              )}
              {result.links && result.links.length > 0 && (
                <div className="mt-3">
                  <p className="text-tiny text-default-500 mb-1">Related resources:</p>
                  <div className="flex flex-wrap gap-2">
                    {result.links.map((link, index) => (
                      <Button 
                        key={index} 
                        size="sm" 
                        variant="flat" 
                        color="default" 
                        startContent={<Icon icon="lucide:external-link" className="text-xs" />}
                      >
                        {link.title}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardBody>
        <CardFooter className="flex justify-between items-center">
          <div className="flex items-center gap-2 text-tiny text-default-500">
            <Icon icon="lucide:calendar" className="text-xs" />
            <span>Last updated: {result.lastUpdated}</span>
          </div>
          <div className="flex gap-2">
            <Button 
              size="sm" 
              variant="flat" 
              color="primary"
              startContent={<Icon icon="lucide:bookmark" className="text-xs" />}
            >
              Save
            </Button>
            <Button 
              size="sm" 
              variant="solid" 
              color="primary"
              startContent={<Icon icon="lucide:file-text" className="text-xs" />}
            >
              View Full Document
            </Button>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
};