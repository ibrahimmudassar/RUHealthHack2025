"use client";

import { useRole } from "@/contexts/RoleContext";
import { DataManagement } from "@/components/data-management";
import { Card, CardBody } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DataManagementPage() {
  const { role } = useRole();
  const router = useRouter();

  useEffect(() => {
    if (role !== "admin") {
      router.push("/home");
    }
  }, [role, router]);

  if (role !== "admin") {
    return (
      <Card>
        <CardBody className="p-8 text-center">
          <Icon icon="lucide:shield-alert" className="mx-auto h-12 w-12 text-warning mb-4" />
          <h3 className="text-lg font-medium mb-2">Admin Access Required</h3>
          <p className="text-default-600">
            You need administrator privileges to access this page.
          </p>
        </CardBody>
      </Card>
    );
  }

  return <DataManagement />;
}

