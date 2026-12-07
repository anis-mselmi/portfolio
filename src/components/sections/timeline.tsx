import { motion } from "framer-motion";
import { TimelineItem } from "@/data/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "../ui/badge";
import SectionWrapper from "../ui/section-wrapper";
import { SectionHeader } from "./section-header";

/** A titled list of cards, used for both Experience and Education. */
const Timeline = ({ id, title, desc, items }: { id: string; title: string; desc: string; items: TimelineItem[] }) => (
  <SectionWrapper id={id} className="z-10 py-20">
    <div className="w-full max-w-4xl px-4 md:px-8 mx-auto">
      <SectionHeader id={id} title={title} desc={desc} className="static mb-10 md:mb-16" />
      <div className="flex flex-col gap-8">
        {items.map((item, index) => (
          <motion.div
            key={item.place}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1, ease: "easeOut" }}
            viewport={{ once: true, margin: "-50px" }}
          >
            <Card className="hover:border-primary/20 transition-colors duration-300">
              <CardHeader className="pb-3">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.logo} alt="" className="h-12 w-auto max-w-28 shrink-0 rounded-md bg-white object-contain p-1" />
                    <div className="space-y-1">
                      <CardTitle className="text-xl font-bold tracking-tight">
                        <a href={item.url} target="_blank" rel="noreferrer" className="hover:underline underline-offset-4 cursor-can-hover rounded-lg">
                          {item.place}
                        </a>
                        {item.honor && (
                          <span className="ml-3 inline-block whitespace-nowrap rounded-full bg-gradient-to-b from-yellow-200 to-yellow-500 px-3 py-1 align-middle text-xs font-bold tracking-normal text-yellow-950">
                            ★ {item.honor}
                          </span>
                        )}
                      </CardTitle>
                      <div className="text-base font-medium text-muted-foreground">{item.title}</div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="w-fit whitespace-nowrap font-mono text-xs font-normal">{item.period}</Badge>
                </div>
              </CardHeader>
              <CardContent className="font-sans text-base text-muted-foreground leading-relaxed">{item.description}</CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  </SectionWrapper>
);

export default Timeline;
