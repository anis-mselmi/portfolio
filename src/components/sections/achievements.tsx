import type { CSSProperties } from "react";
import Image from "next/image";
import { ACHIEVEMENTS } from "@/data/constants";
import SectionWrapper from "../ui/section-wrapper";
import { SectionHeader } from "./section-header";

const AchievementsSection = () => (
  <SectionWrapper id="achievements" className="z-10 py-10 md:py-20">
    <div className="mx-auto w-full max-w-[90rem] lg:px-8">
      <SectionHeader
        id="achievements"
        title="Top Achievements"
        desc="My best results, hand-picked from 10+ wins: podium finishes and selective competitions."
        className="static mb-6 px-4 md:mb-16"
      />
      {/* Always one row: all four on desktop, a sideways swipe on smaller screens */}
      <div className="pointer-events-auto flex snap-x snap-mandatory scroll-px-4 gap-3 md:gap-4 overflow-x-auto overflow-y-hidden overscroll-x-contain px-4 pb-4 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
        {ACHIEVEMENTS.map((item) => (
          <article
            key={item.title}
            className="group flex w-[43vw] shrink-0 snap-start flex-col lg:w-auto overflow-hidden rounded-xl border border-border bg-card transition-colors duration-300 hover:border-[var(--place)]"
            style={{ "--place": item.color } as CSSProperties}
          >
            {/* Wide crop on every screen, so nobody is cut out of the photo */}
            <div className="relative aspect-[3/2] overflow-hidden">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(min-width: 1024px) 25vw, 43vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                style={{ objectPosition: item.position }}
              />
            </div>
            <div className="relative flex-1 border-t-2 border-[var(--place)] px-3 pb-3 pt-6 md:px-5 md:pb-5 md:pt-9">
              {/* The placing sits across the edge of the photo */}
              <p className="absolute -top-3.5 left-2 flex items-baseline gap-1 whitespace-nowrap rounded-md md:-top-5 md:left-4 md:gap-2 md:rounded-lg bg-[var(--place)] px-2 py-1.5 leading-none md:px-3 md:py-2 text-black shadow-lg">
                <span className="text-xs md:text-xl xl:text-2xl">{item.place}</span>
                <span className="text-[9px] md:text-xs">{item.label}</span>
              </p>
              <h3 className="break-words text-xs leading-tight md:text-lg">{item.title}</h3>
              <p className="mt-1 line-clamp-6 font-sans text-[11px] leading-snug md:mt-2 md:line-clamp-none md:text-sm md:leading-relaxed text-muted-foreground">{item.description}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  </SectionWrapper>
);

export default AchievementsSection;
