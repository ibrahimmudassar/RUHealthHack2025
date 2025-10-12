"use client";

import { HomePage } from "@/components/home-page";
import { AdminDashboard } from "@/components/admin-dashboard";
import { AnnouncementSystem } from "@/components/announcement-system";
import { TaskManagement } from "@/components/task-management";
import { useRole } from "@/contexts/RoleContext";
import { Tabs, Tab } from "@heroui/react";
import { Icon } from "@iconify/react";

export default function Home() {
  const { role } = useRole();

  if (role === "admin") {
    return (
      <Tabs aria-label="Admin Dashboard" defaultSelectedKey="progress">
        <Tab
          key="progress"
          title={
            <div className="flex items-center gap-2">
              <Icon icon="lucide:users" />
              <span>Physician Progress</span>
            </div>
          }
        >
          <AdminDashboard />
        </Tab>
        <Tab
          key="tasks"
          title={
            <div className="flex items-center gap-2">
              <Icon icon="lucide:list-checks" />
              <span>Task Management</span>
            </div>
          }
        >
          <TaskManagement />
        </Tab>
        <Tab
          key="announcements"
          title={
            <div className="flex items-center gap-2">
              <Icon icon="lucide:megaphone" />
              <span>Announcements</span>
            </div>
          }
        >
          <AnnouncementSystem />
        </Tab>
      </Tabs>
    );
  }

  return <HomePage />;
}

