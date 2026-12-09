"use client";
import Image from "next/image";
import React from "react";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalTrigger,
  useModal,
} from "../ui/animated-modal";
import { FloatingDock } from "../ui/floating-dock";
import Link from "next/link";

import SmoothScroll from "../smooth-scroll";
import projects, { Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./section-header";

import SectionWrapper from "../ui/section-wrapper";

const ProjectsSection = () => (
  <SectionWrapper id="projects" className="max-w-7xl mx-auto max-md:pb-16 max-md:pt-20 md:min-h-[130vh] md:pb-10">
    <SectionHeader id="projects" title="Projects" className="mb-60 max-md:static md:mb-96" />
    {/* Three per row; phones get a sideways swipe row */}
    <div className="max-md:pointer-events-auto max-md:flex max-md:snap-x max-md:snap-mandatory max-md:scroll-px-4 max-md:gap-3 max-md:overflow-x-auto max-md:overflow-y-hidden max-md:overscroll-x-contain max-md:px-4 max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3">
      {projects.map((project) => (
        <Modall key={project.src} project={project} />
      ))}
    </div>
  </SectionWrapper>
);

const CancelButton = () => {
  const { setOpen } = useModal();
  return (
    <button
      onClick={() => setOpen(false)}
      className="px-2 py-1 bg-gray-200 text-black dark:bg-black dark:border-black dark:text-white border border-gray-300 rounded-md text-sm w-28"
    >
      Cancel
    </button>
  );
};

const Modall = ({ project }: { project: Project }) => {
  return (
    <div className="flex items-center justify-center max-md:shrink-0 max-md:snap-start">
      <Modal>
        <ModalTrigger className="bg-transparent flex justify-center group/modal-btn max-md:p-0">
          <div
            className="relative w-[64vw] md:w-[400px] md:max-w-full h-auto rounded-lg border border-black/15 dark:border-transparent dark:max-md:border-white/10 overflow-hidden"
            style={{ aspectRatio: "3/2" }}
          >
            {[project.src, project.srcLight].map((src, i) => (
              <Image
                key={src}
                className={cn(
                  "absolute w-full h-full top-0 left-0 hover:scale-[1.05] transition-all",
                  i === 0 ? "hidden dark:block" : "dark:hidden"
                )}
                src={src}
                alt={project.title}
                width={450}
                height={300}
              />
            ))}
            <div className="absolute w-full h-1/2 bottom-0 left-0 bg-gradient-to-t from-white via-white/85 dark:from-black dark:via-black/85 to-transparent pointer-events-none">
              <div className="flex flex-col h-full items-start justify-end p-3 md:p-6">
                <div className="text-[13px] md:text-lg leading-tight text-left text-black dark:text-white">{project.title}</div>
                <div className="mt-1 text-[9px] md:text-xs bg-black text-white dark:bg-white dark:text-black rounded-lg w-fit px-2">
                  {project.category}
                </div>
              </div>
            </div>
          </div>
        </ModalTrigger>
        <ModalBody className="md:max-w-4xl md:max-h-[80%] overflow-auto">
          <SmoothScroll isInsideModal={true}>
            <ModalContent>
              <ProjectContents project={project} />
            </ModalContent>
          </SmoothScroll>
          <ModalFooter className="gap-4">
            <CancelButton />
            {project.live && (
              <Link href={project.live} target="_blank">
                <button className="bg-black text-white dark:bg-white dark:text-black text-sm px-2 py-1 rounded-md border border-black w-28">
                  Visit
                </button>
              </Link>
            )}
          </ModalFooter>
        </ModalBody>
      </Modal>
    </div>
  );
};
export default ProjectsSection;

const ProjectContents = ({ project }: { project: Project }) => {
  return (
    <>
      <h4 className="text-lg md:text-2xl text-neutral-600 dark:text-neutral-100 font-bold text-center mb-8">
        {project.title}
      </h4>
      <div className="flex flex-col md:flex-row md:justify-evenly max-w-screen overflow-hidden md:overflow-visible">
        {project.skills.frontend?.length > 0 && (
          <div className="flex flex-row md:flex-col-reverse justify-center items-center gap-2 text-3xl mb-8">
            <p className="text-sm mt-1 text-neutral-600 dark:text-neutral-500">
              Frontend
            </p>
            <FloatingDock items={project.skills.frontend} />
          </div>
        )}
        {project.skills.backend?.length > 0 && (
          <div className="flex flex-row md:flex-col-reverse justify-center items-center gap-2 text-3xl mb-8">
            <p className="text-sm mt-1 text-neutral-600 dark:text-neutral-500">
              Backend
            </p>
            <FloatingDock items={project.skills.backend} />
          </div>
        )}
      </div>
      {project.content}
    </>
  );
};
