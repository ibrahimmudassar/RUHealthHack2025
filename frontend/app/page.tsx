"use client";

import { Navbar } from "@/components/navbar";
import { Button } from "@heroui/react";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();

  return (
    <>
      <Navbar />
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
        <h1 className="text-4xl md:text-6xl font-bold text-center mb-6">
          ConsultAI
        </h1>
        <p className="text-lg md:text-xl text-default-600 max-w-3xl mb-8">
          An AI-powered hospital onboarding and knowledge management system.
        </p>
        <Button
          size="lg"
          color="primary"
          onPress={() => router.push('/sign_in')}
        >
          Get Started
        </Button>
      </div>
    </>
  );
}
