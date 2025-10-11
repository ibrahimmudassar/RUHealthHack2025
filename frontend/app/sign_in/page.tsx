"use client";

import { title } from "@/components/primitives";
import { Button } from "@heroui/button";
import { Card, CardHeader, CardBody, CardFooter } from "@heroui/card";
import { Image } from "@heroui/image";
import { Link } from "@heroui/link";

export default function SignInPage() {
  return (
    <div className="gap-6">
      <h1 className={title()}>Sign In</h1>
      <div className="flex justify-between gap-6 pt-20">
        <Card
          isFooterBlurred
          className="border-none"
          radius="lg"
          as={Link}
          href="/user?role=admin"
        >
          <Image
            alt="Woman listing to music"
            className="object-cover"
            height={200}
            src="https://images.pexels.com/photos/6963857/pexels-photo-6963857.jpeg"
            width={200}
          />
          <CardFooter className="justify-between before:bg-white/10 border-white/20 border-1 overflow-hidden py-1 absolute before:rounded-xl rounded-large bottom-1 w-[calc(100%_-_8px)] shadow-small ml-1 z-10">
            <p className="text-tiny text-white/80">Admin</p>
            <Button
              className="text-tiny text-white bg-black/20"
              color="default"
              radius="lg"
              size="sm"
              variant="flat"
            >
              Notify me
            </Button>
          </CardFooter>
        </Card>
        <Card
          isFooterBlurred
          className="border-none"
          radius="lg"
          as={Link}
          href="/user?role=physician"
        >
          <Image
            alt="Woman listing to music"
            className="object-cover"
            height={200}
            src="https://images.pexels.com/photos/3279202/pexels-photo-3279202.jpeg"
            width={200}
          />
          <CardFooter className="justify-between before:bg-white/10 border-white/20 border-1 overflow-hidden py-1 absolute before:rounded-xl rounded-large bottom-1 w-[calc(100%_-_8px)] shadow-small ml-1 z-10">
            <p className="text-tiny text-white/80">Physician</p>
            <Button
              className="text-tiny text-white bg-black/20"
              color="default"
              radius="lg"
              size="sm"
              variant="flat"
            >
              Notify me
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
