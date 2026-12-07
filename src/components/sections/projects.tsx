"use client";
import Image from "next/image";
import React from "react";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalTrigger,
} from "../ui/animated-modal";
import { FloatingDock } from "../ui/floating-dock";
import Link from "next/link";

import SmoothScroll from "../smooth-scroll";
import projects, { Project } from "@/data/projects";
import { cn } from "@/lib/utils";
import { SectionHeader } from "./section-header";

import SectionWrapper from "../ui/section-wrapper";

const ProjectsSection = () => {
  return (
    <SectionWrapper id="projects" className="max-w-7xl mx-auto md:h-[130vh]">
      <SectionHeader id='projects' title="Projects" />
      <div className="grid grid-cols-1 md:grid-cols-3">
        {projects.length === 0 ? (
          <div className="col-span-1 md:col-span-3 flex items-center justify-center py-24">
            <div className="text-center">
              <div className="text-2xl font-mono">Coming soon</div>
              <p className="text-sm text-neutral-600 dark:text-neutral-500">New projects will be added shortly.</p>
            </div>
          </div>
        ) : (
          projects.map((project) => (
            <Modall key={project.src} project={project} />
          ))
        )}
      </div>
    </SectionWrapper>
  );
};
const Modall = ({ project }: { project: Project }) => {
  return (
    <div className="flex items-center justify-center">
      <Modal>
        <ModalTrigger className="bg-transparent flex justify-center group/modal-btn">
          <div
            className="relative w-[400px] max-w-[90vw] h-auto rounded-lg overflow-hidden"
            style={{ aspectRatio: "3/2" }}
          >
            <Image
              className="absolute w-full h-full top-0 left-0 object-cover hover:scale-[1.05] transition-all"
              src={project.src}
              alt={project.title}
              width={800}
              height={533}
            />
            <div className="absolute w-full h-1/2 bottom-0 left-0 bg-gradient-to-t from-black via-black/85 to-transparent pointer-events-none">
              <div className="flex flex-col h-full items-start justify-end p-6">
                <div className="text-lg text-left text-white">{project.title}</div>
                <div className="text-xs bg-white text-black rounded-lg w-fit px-2">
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
            <Link href={project.link} target="_blank">
              <button className="bg-black text-white dark:bg-white dark:text-black text-sm px-2 py-1 rounded-md border border-black px-4">
                View on GitHub
              </button>
            </Link>
          </ModalFooter>
        </ModalBody>
      </Modal>
    </div>
  );
};
export default ProjectsSection;

const ProjectContents = ({ project }: { project: Project }) => (
  <>
    <h4 className="text-lg md:text-2xl text-neutral-600 dark:text-neutral-100 font-bold text-center mb-8">
      {project.title}
    </h4>
    <div className="flex flex-col items-center gap-2 text-3xl mb-8">
      <FloatingDock items={project.skills} />
      <p className="text-sm text-neutral-600 dark:text-neutral-500">Built with</p>
    </div>
    <Image src={project.src} alt={project.title} width={1000} height={600} className="w-full h-auto rounded-lg mb-6" />
    <ul className="list-disc ml-5 space-y-2 font-sans text-neutral-700 dark:text-neutral-300">
      {project.content.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  </>
);
