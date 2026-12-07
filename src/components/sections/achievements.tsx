import Image from "next/image";
import { ACHIEVEMENTS } from "@/data/constants";
import { Card } from "@/components/ui/card";
import SectionWrapper from "../ui/section-wrapper";
import { SectionHeader } from "./section-header";

const AchievementsSection = () => (
  <SectionWrapper id="achievements" className="z-10 py-20">
    <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
      <SectionHeader
        id="achievements"
        title="Top Achievements"
        desc="My best results, hand-picked from 10+ wins: podium finishes and selective competitions."
        className="static mb-10 md:mb-16"
      />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {ACHIEVEMENTS.map((item) => (
          <Card key={item.title} className="overflow-hidden">
            <div className="relative h-52">
              <Image src={item.image} alt={item.title} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" style={{ objectPosition: item.position }} />
              <span className="absolute bottom-3 left-3 rounded-lg bg-white px-2 py-0.5 text-xs text-black">★ {item.badge}</span>
            </div>
            <div className="p-4">
              <h3 className="break-words text-lg leading-tight">{item.title}</h3>
              <p className="mt-2 font-sans text-sm text-muted-foreground">{item.description}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  </SectionWrapper>
);

export default AchievementsSection;
