"use client";

import React from "react";
import SmoothScroll from "@/components/smooth-scroll";
import { cn } from "@/lib/utils";
import AnimatedBackground from "@/components/animated-background";
import SkillsSection from "@/components/sections/skills";
import Timeline from "@/components/sections/timeline";
import AchievementsSection from "@/components/sections/achievements";
import { EDUCATION, EXPERIENCE } from "@/data/constants";
import ProjectsSection from "@/components/sections/projects";
import ContactSection from "@/components/sections/contact";
import HeroSection from "@/components/sections/hero";

function MainPage() {
  return (
    <SmoothScroll>
      <AnimatedBackground />
      <main className={cn("bg-slate-100 dark:bg-transparent canvas-overlay-mode")}>
        <HeroSection />
        <SkillsSection />
        <Timeline id="experience" title="Experience" desc="My professional journey." items={EXPERIENCE} />
        <ProjectsSection />
        <Timeline id="education" title="Education" desc="From science fundamentals to AI-focused engineering." items={EDUCATION} />
        <AchievementsSection />
        <ContactSection />
      </main>
    </SmoothScroll>
  );
}

export default MainPage;
