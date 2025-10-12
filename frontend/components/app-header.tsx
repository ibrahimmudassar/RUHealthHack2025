"use client";

import React from "react";
import {
  Button,
  Chip,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { ThemeSwitcher } from "./theme-switcher";
import { NotificationBell } from "./notification-bell";
import { useRole } from "../contexts/RoleContext";

export const AppHeader = () => {
  const { role, setRole, getPendingTasksCount } = useRole();
  const pendingCount = getPendingTasksCount();

  return (
    <header className="bg-content1 shadow-sm border-b border-divider">
      <div className="px-8 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-foreground">
            Hospital Knowledge Base
          </h1>
          
          <div className="flex items-center space-x-4">
            <NotificationBell />

            <Dropdown>
              <DropdownTrigger>
                <Button
                  variant="flat"
                  size="sm"
                  startContent={
                    <Icon
                      icon={
                        role === "admin"
                          ? "lucide:shield-check"
                          : "lucide:user"
                      }
                      className="h-4 w-4"
                    />
                  }
                  endContent={
                    pendingCount > 0 && role === "admin" ? (
                      <Chip size="sm" color="warning" variant="solid">
                        {pendingCount}
                      </Chip>
                    ) : null
                  }
                >
                  {role === "admin" ? "Admin" : "Physician"}
                </Button>
              </DropdownTrigger>
              <DropdownMenu
                aria-label="Role selection"
                onAction={(key) => setRole(key as "admin" | "physician")}
              >
                <DropdownItem
                  key="admin"
                  startContent={
                    <Icon icon="lucide:shield-check" className="h-4 w-4" />
                  }
                  description="Full access to all features"
                  className={role === "admin" ? "bg-primary/10" : ""}
                >
                  Admin Mode
                  {pendingCount > 0 && (
                    <Chip
                      size="sm"
                      color="warning"
                      variant="flat"
                      className="ml-2"
                    >
                      {pendingCount} pending
                    </Chip>
                  )}
                </DropdownItem>
                <DropdownItem
                  key="physician"
                  startContent={
                    <Icon icon="lucide:user" className="h-4 w-4" />
                  }
                  description="Standard physician access"
                  className={role === "physician" ? "bg-primary/10" : ""}
                >
                  Physician Mode
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
            
            <ThemeSwitcher />
          </div>
        </div>
      </div>
    </header>
  );
};

