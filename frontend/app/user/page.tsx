"use client";

import { useEffect } from "react";
import { useSearchParams, notFound, useRouter } from "next/navigation";
import { useRole } from "@/contexts/RoleContext";
import { Card, CardBody } from "@heroui/card";
import { Spinner } from "@heroui/react";

export default function UserPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setRole } = useRole();
  const roleParam = searchParams.get("role");

  useEffect(() => {
    if (roleParam === "admin" || roleParam === "physician") {
      setRole(roleParam);
      router.push("/home");
    }
  }, [roleParam, setRole, router]);

  // Validate role
  if (roleParam !== "admin" && roleParam !== "physician") {
    notFound();
  }

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <Card>
        <CardBody className="p-8 text-center">
          <Spinner size="lg" className="mb-4" />
          <p className="text-default-600">Signing in as {roleParam}...</p>
        </CardBody>
      </Card>
    </div>
  );
}
