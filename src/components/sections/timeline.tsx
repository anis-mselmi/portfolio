import { motion } from "framer-motion";
import { TimelineItem } from "@/data/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "../ui/badge";
import SectionWrapper from "../ui/section-wrapper";
import { SectionHeader } from "./section-header";

/** A titled list of job cards. */
const Timeline = ({ id, title, desc, items }: { id: string; title: string; desc: string; items: TimelineItem[] }) => (
  <SectionWrapper id={id} className="z-10 pb-10 pt-20 md:py-20">
    <div className="w-full max-w-4xl px-4 md:px-8 mx-auto">
      <SectionHeader id={id} title={title} desc={desc} className="static mb-6 md:mb-16" />
      <div className="flex flex-col gap-3 md:gap-8">
        {items.map((item, index) => (
          <motion.div
            key={item.place}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1, ease: "easeOut" }}
            viewport={{ once: true, margin: "-50px" }}
          >
            <Card className="hover:border-primary/20 transition-colors duration-300">
              <CardHeader className="p-4 pb-2 md:p-6 md:pb-3">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-2 md:gap-4">
                  <div className="flex items-center gap-3 md:gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.logo} alt="" className="h-9 md:h-12 w-auto max-w-20 md:max-w-28 shrink-0 rounded-md bg-white object-contain p-1" />
                    <div className="md:space-y-1">
                      <CardTitle className="text-sm md:text-xl font-bold tracking-tight">
                        <a href={item.url} target="_blank" rel="noreferrer" className="hover:underline underline-offset-4 cursor-can-hover rounded-lg">
                          {item.place}
                        </a>
                      </CardTitle>
                      <div className="text-xs md:text-base font-medium text-muted-foreground">{item.title}</div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="w-fit whitespace-nowrap font-mono text-[10px] md:text-xs font-normal">{item.period}</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0 md:p-6 md:pt-0 font-sans text-xs md:text-base text-muted-foreground leading-relaxed">
                <ul className="list-disc list-outside ml-4 space-y-1 md:space-y-2">
                  {item.description.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  </SectionWrapper>
);

export default Timeline;
