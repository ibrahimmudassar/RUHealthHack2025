"use client";

import React from "react";
import { Card, CardBody, Button } from "@heroui/react";
import { Icon } from "@iconify/react";

interface CategorySidebarProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export const CategorySidebar: React.FC<CategorySidebarProps> = ({ 
  selectedCategory, 
  onCategoryChange 
}) => {
  const categories = [
    { id: "all", name: "All Categories", icon: "lucide:layout-grid" },
    { id: "protocol", name: "Clinical Protocols", icon: "lucide:clipboard-list" },
    { id: "workflow", name: "Workflows", icon: "lucide:git-branch" },
    { id: "medication", name: "Medications", icon: "lucide:pill" },
    { id: "equipment", name: "Equipment", icon: "lucide:stethoscope" },
    { id: "contact", name: "Contact Directory", icon: "lucide:users" },
  ];

  return (
    <Card>
      <CardBody className="p-2">
        <h3 className="text-medium font-semibold px-2 py-2">Categories</h3>
        <div className="space-y-1 mt-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant="flat"
              color={selectedCategory === category.id ? "primary" : "default"}
              className={`justify-start w-full ${selectedCategory === category.id ? 'bg-primary-100' : ''}`}
              startContent={<Icon icon={category.icon} className="text-lg" />}
              onPress={() => onCategoryChange(category.id)}
            >
              {category.name}
            </Button>
          ))}
        </div>
      </CardBody>
    </Card>
  );
};