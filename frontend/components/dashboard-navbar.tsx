"use client";

import React from "react";
import {
  Navbar as HeroUINavbar,
  NavbarContent,
  NavbarMenu,
  NavbarMenuToggle,
  NavbarBrand,
  NavbarItem,
  NavbarMenuItem,
} from "@heroui/navbar";
import { Button, Chip, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";
import { Link } from "@heroui/link";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@iconify/react";
import { ThemeSwitch } from "@/components/theme-switch";
import { NotificationBell } from "@/components/notification-bell";
import { useRole } from "@/contexts/RoleContext";

export const DashboardNavbar = () => {
  const pathname = usePathname();
  const { role, setRole, getPendingTasksCount } = useRole();
  const pendingCount = getPendingTasksCount();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const navLinks = [
    { href: "/home", label: "Home", icon: "lucide:home", roles: ["physician", "admin"] },
    { href: "/search", label: "Search", icon: "lucide:search", roles: ["physician", "admin"] },
    { href: "/calendar", label: "Calendar", icon: "lucide:calendar", roles: ["physician", "admin"] },
    { href: "/faq", label: "FAQ", icon: "lucide:help-circle", roles: ["physician", "admin"] },
    { href: "/floor-map", label: "Floor Map", icon: "lucide:map", roles: ["physician", "admin"] },
    { href: "/data-import", label: "Data Import", icon: "lucide:upload", roles: ["admin"] },
    { href: "/data-management", label: "Data Management", icon: "lucide:database", roles: ["admin"] },
  ];

  const allowedLinks = navLinks.filter((link) => link.roles.includes(role));

  return (
    <HeroUINavbar maxWidth="full" position="sticky" isBordered isMenuOpen={isMenuOpen} onMenuOpenChange={setIsMenuOpen}>
      <NavbarContent className="basis-1/5 sm:basis-full" justify="start">
        <NavbarBrand as="li" className="gap-3 max-w-fit">
          <NextLink className="flex justify-start items-center gap-2" href="/home">
            <Icon icon="lucide:stethoscope" className="text-primary h-6 w-6" />
            <p className="font-bold text-lg">Hospital KB</p>
          </NextLink>
        </NavbarBrand>

        {/* Desktop Navigation */}
        <ul className="hidden lg:flex gap-2 justify-start ml-4">
          {allowedLinks.map((item) => (
            <NavbarItem key={item.href} isActive={pathname === item.href}>
              <Button
                as={NextLink}
                href={item.href}
                variant={pathname === item.href ? "flat" : "light"}
                color={pathname === item.href ? "primary" : "default"}
                size="sm"
                startContent={<Icon icon={item.icon} className="h-4 w-4" />}
              >
                {item.label}
              </Button>
            </NavbarItem>
          ))}
        </ul>
      </NavbarContent>

      <NavbarContent className="hidden sm:flex basis-1/5 sm:basis-full" justify="end">
        <NavbarItem className="hidden sm:flex gap-2">
          <NotificationBell />
          
          {/* Role Switcher */}
          <Dropdown>
            <DropdownTrigger>
              <Button
                variant="flat"
                size="sm"
                startContent={
                  <Icon
                    icon={role === "admin" ? "lucide:shield-check" : "lucide:user"}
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
                startContent={<Icon icon="lucide:shield-check" className="h-4 w-4" />}
                description="Full access to all features"
                className={role === "admin" ? "bg-primary/10" : ""}
              >
                Admin Mode
                {pendingCount > 0 && (
                  <Chip size="sm" color="warning" variant="flat" className="ml-2">
                    {pendingCount} pending
                  </Chip>
                )}
              </DropdownItem>
              <DropdownItem
                key="physician"
                startContent={<Icon icon="lucide:user" className="h-4 w-4" />}
                description="Standard physician access"
                className={role === "physician" ? "bg-primary/10" : ""}
              >
                Physician Mode
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>

          <ThemeSwitch />
        </NavbarItem>
      </NavbarContent>

      <NavbarContent className="sm:hidden basis-1 pl-4" justify="end">
        <NotificationBell />
        <ThemeSwitch />
        <NavbarMenuToggle />
      </NavbarContent>

      {/* Mobile Menu */}
      <NavbarMenu>
        <div className="mx-4 mt-2 flex flex-col gap-2">
          {/* Role Badge */}
          <div className="flex items-center gap-2 px-3 py-2 mb-2 rounded-lg bg-default-100">
            <Icon
              icon={role === "admin" ? "lucide:shield-check" : "lucide:user"}
              className="h-4 w-4"
            />
            <span className="text-sm font-medium">
              {role === "admin" ? "Admin Mode" : "Physician Mode"}
            </span>
            {pendingCount > 0 && role === "admin" && (
              <Chip size="sm" color="warning" variant="flat">
                {pendingCount}
              </Chip>
            )}
          </div>

          {allowedLinks.map((item, index) => (
            <NavbarMenuItem key={`${item.href}-${index}`}>
              <Link
                as={NextLink}
                color={pathname === item.href ? "primary" : "foreground"}
                href={item.href}
                size="lg"
                className="w-full"
                onPress={() => setIsMenuOpen(false)}
              >
                <div className="flex items-center gap-2">
                  <Icon icon={item.icon} className="h-5 w-5" />
                  {item.label}
                </div>
              </Link>
            </NavbarMenuItem>
          ))}

          <NavbarMenuItem>
            <Link
              as={NextLink}
              color="danger"
              href="/"
              size="lg"
              className="w-full"
              onPress={() => {
                localStorage.removeItem('hospital-kb-user-role');
                localStorage.removeItem('hospital-kb-task-statuses');
                setIsMenuOpen(false);
              }}
            >
              <div className="flex items-center gap-2">
                <Icon icon="lucide:log-out" className="h-5 w-5" />
                Sign Out
              </div>
            </Link>
          </NavbarMenuItem>
        </div>
      </NavbarMenu>
    </HeroUINavbar>
  );
};

