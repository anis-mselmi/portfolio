import { ReactNode } from "react";
import Image from "next/image";
import { SiFastify, SiGooglegemini, SiJsonwebtokens, SiNvidia, SiOllama, SiOpencv, SiOpenjdk, SiPostgresql, SiPython, SiReact, SiSpringboot, SiSqlite, SiStreamlit, SiSwagger, SiTailwindcss, SiTypescript } from "react-icons/si";
import { TypographyH3, TypographyP } from "@/components/ui/typography";

export type Skill = { title: string; bg: string; fg: string; icon: ReactNode };
const skill = (title: string, icon: ReactNode): Skill => ({ title, icon, bg: "black", fg: "white" });

export type Project = {
  id: string;
  category: string;
  title: string;
  /** Card covers, 900x600, for dark and light mode. */
  src: string;
  srcLight: string;
  skills: { frontend: Skill[]; backend: Skill[] };
  content: ReactNode;
  live: string;
};

const Details = ({ title, image, size, stack, children }: { title: string; image: string; size: [number, number]; stack: string; children: ReactNode }) => (
  <div className="space-y-6">
    <Image src={image} alt={`${title} screenshot`} width={size[0]} height={size[1]} className="w-full rounded-lg h-auto" />
    <div className="space-y-3">
      <TypographyH3>{title}</TypographyH3>
      {children}
      <TypographyP>
        <strong>Tech Stack:</strong> {stack}
      </TypographyP>
    </div>
  </div>
);

const projects: Project[] = [
  {
    id: "smartpark",
    category: "Computer Vision / RAG",
    title: "SmartPark | License Plate Recognition",
    src: "/assets/projects/smartpark-cover.png",
    srcLight: "/assets/projects/smartpark-cover-light.png",
    skills: {
      frontend: [skill("Streamlit", <SiStreamlit />)],
      backend: [skill("Python", <SiPython />), skill("OpenCV", <SiOpencv />), skill("Ollama", <SiOllama />), skill("SQLite", <SiSqlite />)],
    },
    live: "https://github.com/anis-mselmi/SmartParkTN-D-tection-automatique-des-plaques-tunisiennes-ALPR-pour-parking",
    content: (
      <Details title="SmartPark | License Plate Recognition" image="/assets/projects/smartpark.webp" size={[800, 381]} stack="Python, YOLOv8, OpenCV, Ollama, LangChain, Streamlit, SQLite.">
        <TypographyP>
          Reads <strong>Tunisian number plates</strong> from gate camera video, even at night or in the rain, then
          grants access by profile: VIP, subscriber or blocklist. Each stay is billed by the second.
        </TypographyP>
        <TypographyP>
          A <strong>local RAG assistant</strong> answers staff questions about the parking rules.
        </TypographyP>
      </Details>
    ),
  },
  {
    id: "marsad",
    category: "Computer Vision / Football",
    title: "Marsad | Football Tracking Pipeline",
    src: "/assets/projects/marsad-cover.png",
    srcLight: "/assets/projects/marsad-cover-light.png",
    skills: {
      frontend: [],
      backend: [skill("Python", <SiPython />), skill("OpenCV", <SiOpencv />), skill("NVIDIA CUDA", <SiNvidia />)],
    },
    live: "https://github.com/anis-mselmi/project-review",
    content: (
      <Details title="Marsad | Football Tracking Pipeline" image="/assets/projects/marsad.webp" size={[1005, 566]} stack="Python, YOLOv8, BoT-SORT, OpenCV, CUDA.">
        <TypographyP>
          Tracks every <strong>player, goalkeeper and referee</strong> in broadcast football footage, telling the
          teams apart by kit and keeping one ID per person.
        </TypographyP>
        <TypographyP>
          The play is mapped onto a <strong>live minimap</strong> of the pitch.
        </TypographyP>
      </Details>
    ),
  },
  {
    id: "certtrack",
    category: "Backend / Spring Boot",
    title: "CertTrack | Certification Tracker",
    src: "/assets/projects/certtrack-cover.png",
    srcLight: "/assets/projects/certtrack-cover-light.png",
    skills: {
      frontend: [],
      backend: [skill("Java", <SiOpenjdk />), skill("Spring Boot", <SiSpringboot />), skill("JWT", <SiJsonwebtokens />), skill("Swagger", <SiSwagger />), skill("PostgreSQL", <SiPostgresql />)],
    },
    live: "https://github.com/anis-mselmi/CertTrack",
    content: (
      <Details title="CertTrack | Certification Tracker" image="/assets/projects/certtrack.png" size={[1833, 960]} stack="Java 21, Spring Boot 3, Thymeleaf, JWT, Swagger, H2, PostgreSQL.">
        <TypographyP>
          Tracks certifications and skills in one self-contained <strong>Spring Boot 3</strong> app, with a{" "}
          <strong>JWT-secured REST API</strong> and a dashboard with a progress summary.
        </TypographyP>
        <TypographyP>Zero-setup H2 for development switches to PostgreSQL in production.</TypographyP>
      </Details>
    ),
  },
  {
    id: "pow",
    category: "Full Stack / AI",
    title: "POW | Skills-Verified Hiring",
    src: "/assets/projects/pow-cover.png",
    srcLight: "/assets/projects/pow-cover-light.png",
    skills: {
      frontend: [skill("React", <SiReact />), skill("TypeScript", <SiTypescript />), skill("Tailwind CSS", <SiTailwindcss />)],
      backend: [skill("Fastify", <SiFastify />), skill("PostgreSQL", <SiPostgresql />), skill("Gemini", <SiGooglegemini />)],
    },
    // The repository is private, so this opens the deployed app.
    live: "https://pow-platform-five.vercel.app",
    content: (
      <Details title="POW | Skills-Verified Hiring" image="/assets/projects/pow.webp" size={[1540, 855]} stack="React, TypeScript, Tailwind CSS, Fastify, PostgreSQL with pgvector, Gemini.">
        <TypographyP>
          A recruitment platform where engineers <strong>prove their skills</strong> by solving scoped, paid challenges
          from companies. Company engineers review the work, and accepted contributions feed a hiring pipeline.
        </TypographyP>
        <TypographyP>
          Accepted work earns an <strong>Ed25519-signed certificate</strong> that anyone can verify, and{" "}
          <strong>Gemini-powered semantic matching</strong> pairs engineers with challenges.
        </TypographyP>
      </Details>
    ),
  },
];

export default projects;
