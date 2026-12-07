import { ReactNode } from "react";
import { SiJsonwebtokens, SiNvidia, SiOllama, SiOpencv, SiOpenjdk, SiPostgresql, SiPython, SiSpringboot, SiSqlite, SiStreamlit, SiSwagger } from "react-icons/si";

export type Skill = { title: string; bg: string; fg: string; icon: ReactNode };
const skill = (title: string, icon: ReactNode): Skill => ({ title, icon, bg: "black", fg: "white" });

export type Project = {
  id: string;
  category: string;
  title: string;
  src: string;
  skills: Skill[];
  content: string[];
  link: string;
};

const projects: Project[] = [
  {
    id: "smartpark",
    category: "Computer Vision / RAG",
    title: "SmartPark",
    src: "/assets/projects/smartpark.webp",
    skills: [skill("Python", <SiPython />), skill("OpenCV", <SiOpencv />), skill("Ollama", <SiOllama />), skill("Streamlit", <SiStreamlit />), skill("SQLite", <SiSqlite />)],
    content: [
      "Reads Tunisian number plates from gate camera video, even at night or in the rain, using YOLOv8 detection and OCR.",
      "Grants access by profile (VIP, subscriber, blocklist) and bills each stay by the second.",
      "A local RAG assistant answers staff questions about the parking rules.",
    ],
    link: "https://github.com/anis-mselmi/SmartParkTN-D-tection-automatique-des-plaques-tunisiennes-ALPR-pour-parking",
  },
  {
    id: "marsad",
    category: "Computer Vision / Football",
    title: "Marsad",
    src: "/assets/projects/marsad.webp",
    skills: [skill("Python", <SiPython />), skill("OpenCV", <SiOpencv />), skill("NVIDIA CUDA", <SiNvidia />)],
    content: [
      "Tracks every player, goalkeeper and referee in broadcast football footage.",
      "Tells the teams apart by kit, keeps one ID per person and maps the play onto a live minimap.",
      "Built on YOLOv8 detection and BoT-SORT tracking.",
    ],
    link: "https://github.com/anis-mselmi/project-review",
  },
  {
    id: "certtrack",
    category: "Backend / Spring Boot",
    title: "CertTrack",
    src: "/assets/projects/certtrack.png",
    skills: [skill("Java", <SiOpenjdk />), skill("Spring Boot", <SiSpringboot />), skill("JWT", <SiJsonwebtokens />), skill("Swagger", <SiSwagger />), skill("PostgreSQL", <SiPostgresql />)],
    content: [
      "Tracks certifications and skills in one self-contained Spring Boot 3 app.",
      "A JWT-secured REST API documented in Swagger, and a dashboard with a progress summary.",
      "Zero-setup H2 for development that switches to PostgreSQL in production.",
    ],
    link: "https://github.com/anis-mselmi/CertTrack",
  },
];

export default projects;
