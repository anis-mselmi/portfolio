import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { ACHIEVEMENTS } from "@/data/constants";
import SectionWrapper from "../ui/section-wrapper";
import { SectionHeader } from "./section-header";

/** Each result is an event pass hanging from its lanyard. It swings in, and swings again on hover. */
const AchievementsSection = () => {
  const still = useReducedMotion();
  return (
    <SectionWrapper id="achievements" className="z-10 py-10 md:py-20">
      <div className="mx-auto w-full max-w-6xl lg:px-4">
        <SectionHeader
          id="achievements"
          title="Top Achievements"
          desc="My best results, hand-picked from 10+ wins: podium finishes and selective competitions."
          className="static mb-4 px-4 md:mb-8"
        />
        {/* Always one row: all four on desktop, a sideways swipe on smaller screens */}
        <div className="pointer-events-auto flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto overflow-y-hidden overscroll-x-contain px-4 pb-8 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
          {ACHIEVEMENTS.map((item, index) => (
            <div key={item.title} className="flex w-[48vw] max-w-60 shrink-0 snap-start lg:w-auto lg:max-w-none">
              <motion.div
                className="flex w-full origin-top flex-col"
                initial={still ? false : { opacity: 0, rotate: index % 2 ? 9 : -9 }}
                whileInView={{ opacity: 1, rotate: 0 }}
                whileHover={still ? undefined : { rotate: index % 2 ? -2.5 : 2.5 }}
                transition={{ rotate: { type: "spring", stiffness: 45, damping: 3.5 }, opacity: { duration: 0.4 } }}
                viewport={{ once: true, amount: 0.2 }}
              >
                {/* Lanyard and clip */}
                <svg viewBox="0 0 120 92" aria-hidden className="relative z-10 -mb-[22px] h-[76px] shrink-0 self-center [mask-image:linear-gradient(transparent,#000_55%)]">
                  <path d="M26 0h15l26 56H53z" fill={item.color} />
                  <path d="M94 0H79L53 56h14z" fill={item.color} style={{ filter: "brightness(.7)" }} />
                  <rect x="51" y="53" width="18" height="9" rx="2" fill="#8d94a0" />
                  <path d="M60 62v5m-5 4a5 5 0 0 1 10 0v9a5 5 0 0 1-10 0z" fill="none" stroke="#c3c8d0" strokeWidth="3" />
                </svg>
                <article className="flex w-full flex-1 flex-col overflow-hidden rounded-2xl border bg-card shadow-xl">
                  <div className="px-3 pb-2.5 pt-2.5 text-white md:px-4 md:pb-3" style={{ background: item.color }}>
                    <div className="mx-auto h-2.5 w-12 rounded-full bg-background shadow-inner" />
                    <p className="mt-3 text-2xl leading-none tracking-tight md:text-3xl">{item.place}</p>
                    <p className="mt-1 font-sans text-xs font-semibold md:text-sm">{item.label}</p>
                  </div>
                  {/* Wide crop on every screen, so nobody is cut out of the photo */}
                  <div className="relative aspect-[3/2]">
                    <Image src={item.image} alt={item.title} fill sizes="(min-width: 1024px) 270px, 240px" className="object-cover" style={{ objectPosition: item.position }} />
                  </div>
                  <div className="p-3 md:p-4">
                    <h3 className="break-words text-[13px] leading-tight tracking-tight md:text-base md:leading-tight">
                      {/* Zero-width spaces let the underscored name wrap on narrow cards */}
                      {item.title.replace(/_/g, "_\u200b")}
                    </h3>
                    <p className="mt-1.5 font-sans text-xs leading-snug text-muted-foreground md:text-[13px]">{item.description}</p>
                  </div>
                </article>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
    </SectionWrapper>
  );
};

export default AchievementsSection;
