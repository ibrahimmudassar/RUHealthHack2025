"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@iconify/react";
import { useRole } from "../contexts/RoleContext";
import { Button, Divider, Chip } from "@heroui/react";

export const AppSidebar = () => {
  const { role, getPendingTasksCount } = useRole();
  const pathname = usePathname();
  const pendingCount = getPendingTasksCount();

  const navLinks = [
    { href: "/home", label: "Home", icon: "lucide:home", roles: ["physician", "admin"] },
    { href: "/search", label: "Search", icon: "lucide:search", roles: ["physician", "admin"] },
    { href: "/calendar", label: "Calendar", icon: "lucide:calendar", roles: ["physician", "admin"] },
    { href: "/faq", label: "FAQ", icon: "lucide:help-circle", roles: ["physician", "admin"] },
    { href: "/floor-map", label: "Floor Map", icon: "lucide:map", roles: ["physician", "admin"] },
  ];

  const adminLinks = [
    { href: "/data-import", label: "Data Import", icon: "lucide:upload", roles: ["admin"] },
    { href: "/data-management", label: "Data Management", icon: "lucide:database", roles: ["admin"] },
  ];

  const allowedLinks = navLinks.filter((link) => link.roles.includes(role));
  const allowedAdminLinks = adminLinks.filter((link) => link.roles.includes(role));

  return (
    <aside className="w-64 bg-content1 border-r border-divider h-full flex flex-col">
      <div className="p-4">
        <Link href="/home" className="flex items-center gap-2 mb-6">
          <Icon icon="lucide:stethoscope" className="text-primary h-6 w-6" />
          <span className="font-semibold text-lg">Hospital KB</span>
        </Link>

        <div className="mb-4">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-default-100">
            <Icon
              icon={role === "admin" ? "lucide:shield-check" : "lucide:user"}
              className="h-4 w-4"
            />
            <span className="text-sm font-medium">
              {role === "admin" ? "Admin" : "Physician"}
            </span>
            {pendingCount > 0 && role === "admin" && (
              <Chip size="sm" color="warning" variant="flat">
                {pendingCount}
              </Chip>
            )}
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {allowedLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link key={link.href} href={link.href}>
              <div
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-default-100 text-default-700"
                }`}
              >
                <Icon icon={link.icon} className="h-5 w-5" />
                <span className="text-sm font-medium">{link.label}</span>
              </div>
            </Link>
          );
        })}

        {allowedAdminLinks.length > 0 && (
          <>
            <Divider className="my-3" />
            <div className="px-3 py-2">
              <span className="text-xs font-semibold text-default-500 uppercase">
                Admin Tools
              </span>
            </div>
            {allowedAdminLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link key={link.href} href={link.href}>
                  <div
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-default-100 text-default-700"
                    }`}
                  >
                    <Icon icon={link.icon} className="h-5 w-5" />
                    <span className="text-sm font-medium">{link.label}</span>
                  </div>
                </Link>
              );
            })}
          </>
        )}
      </nav>

      <div className="p-4 border-t border-divider">
        <Button
          as={Link}
          href="/"
          variant="light"
          size="sm"
          fullWidth
          startContent={<Icon icon="lucide:log-out" className="h-4 w-4" />}
          onClick={() => {
            localStorage.removeItem('hospital-kb-user-role');
            localStorage.removeItem('hospital-kb-task-statuses');
          }}
        >
          Sign Out
        </Button>
      </div>
    </aside>
  );
};

