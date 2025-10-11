import { Link } from "@heroui/link";
import { Snippet } from "@heroui/snippet";
import { Code } from "@heroui/code";
import { Button } from "@heroui/button";

import { button as buttonStyles } from "@heroui/theme";

import { siteConfig } from "@/config/site";
import { title, subtitle } from "@/components/primitives";
import { instrument } from "@/config/fonts";

import { FlipWords } from "@/components/flip-words";

import { GithubIcon } from "@/components/icons";
import clsx from "clsx";

export default function Home() {
  const words = ["Administrators", "Physicians"];

  return (
    <section className="flex flex-col items-center justify-center gap-4 py-8 md:py-10">
      <div className="flex justify-center items-center px-4">
        <div
          className={clsx(
            "text-2xl lg:text-8xl mx-auto font-normal text-neutral-600 dark:text-neutral-400 pt-16"
          )}
        >
          AI-powered Onboarding
          <div className="flex justify-center">
            for
            <FlipWords words={words} />
          </div>
        </div>
      </div>

      <div className="mt-8">
        <Button size="lg" variant="shadow" color="primary">
          Get a quote
        </Button>
      </div>
    </section>
  );
}
