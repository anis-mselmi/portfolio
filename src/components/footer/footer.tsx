import React from "react";
import Link from "next/link";
import SocialMediaButtons from "../social/social-media-icons";
import { config } from "@/data/config";

function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="flex w-full shrink-0 flex-col items-center gap-2 border-t border-border px-4 py-6 sm:grid sm:grid-cols-[1fr_auto_1fr] md:px-6">
      <p className="text-xs text-gray-500 dark:text-gray-400">
        © {year} {config.author}. All rights reserved.
      </p>
      <SocialMediaButtons />
      <Link
        href="/quote"
        className="z-10 text-sm underline-offset-4 hover:underline cursor-can-hover rounded-lg sm:justify-self-end"
      >
        Quote
      </Link>
    </footer>
  );
}

export default Footer;
