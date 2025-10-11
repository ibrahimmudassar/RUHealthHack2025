"use client";

import { title } from "@/components/primitives";
import { Button } from "@heroui/button";
import { Card, CardHeader, CardBody, CardFooter } from "@heroui/card";
import { Image } from "@heroui/image";
import { Link } from "@heroui/link";
import { useSearchParams, notFound } from "next/navigation";
import { Avatar, AvatarGroup, AvatarIcon } from "@heroui/avatar";
import { Progress } from "@heroui/progress";

function toTitleCase(str) {
  if (!str) {
    return ""; // Handle empty or null strings
  }

  return str
    .toLowerCase() // Convert the entire string to lowercase first
    .split(" ") // Split the string into an array of words
    .map((word) => {
      // Capitalize the first letter of each word
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" "); // Join the words back into a single string
}

export default function UserPage() {
  const searchParams = useSearchParams();
  const role = searchParams.get("role"); // 👈 read the ?role= value

  // 👇 Validate role
  if (role !== "admin" && role !== "physician") {
    notFound(); // redirects to Next.js 404 page
  }

  return (
    <div className="flex flex-col gap-8 w-full">
      <h1 className={title()}>{toTitleCase(role)}</h1>
      <Card className="w-full p-4 shadow-md ">
        <CardHeader className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Avatar
              color="primary"
              size="lg"
              className="text-white font-semibold"
            />
            <div>
              <h2 className="text-xl font-semibold"></h2>
              <p className="text-sm text-default-500">
                Progress toward completion
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-lg font-semibold">{67}%</p>
          </div>
        </CardHeader>

        <CardBody>
          <Progress
            value={67}
            color="primary"
            size="lg"
            className="w-full"
            showValueLabel={false}
            aria-label="Physician Progress"
          />
        </CardBody>
      </Card>
    </div>
  );
}
