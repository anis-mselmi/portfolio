/**
 * Keys of the 3D keyboard. Each value is the name of a key object inside
 * skills-keyboard.spline, left over from the original template, so it does
 * not match the tool printed on the key. The logo images live in that file.
 */
export enum SkillNames {
  JS = "js",
  TS = "ts",
  PYTORCH = "html",
  OPENCV = "css",
  REACT = "react",
  SPRING = "vue",
  OLLAMA = "nextjs",
  FASTAPI = "tailwind",
  NODE = "nodejs",
  JAVA = "express",
  POSTGRES = "postgres",
  CUDA = "mongodb",
  GIT = "git",
  GITHUB = "github",
  SQLITE = "prettier",
  STREAMLIT = "npm",
  HF = "firebase",
  PYTHON = "wordpress",
  LINUX = "linux",
  DOCKER = "docker",
  MYSQL = "nginx",
  TENSORFLOW = "aws",
  SKLEARN = "vim",
  VERCEL = "vercel",
}
export type Skill = { name: string; label: string; shortDescription: string; color: string };
export const SKILLS: Record<SkillNames, Skill> = {
  [SkillNames.JS]: { name: "js", label: "JavaScript", shortDescription: "Makes web pages do things", color: "#f0db4f" },
  [SkillNames.TS]: { name: "ts", label: "TypeScript", shortDescription: "JavaScript that catches mistakes early", color: "#007acc" },
  [SkillNames.PYTORCH]: { name: "html", label: "PyTorch", shortDescription: "Where the models get trained", color: "#ee4c2c" },
  [SkillNames.OPENCV]: { name: "css", label: "OpenCV", shortDescription: "Teaching computers to see", color: "#5c3ee8" },
  [SkillNames.REACT]: { name: "react", label: "React", shortDescription: "Interfaces built from components", color: "#61dafb" },
  [SkillNames.SPRING]: { name: "vue", label: "Spring Boot", shortDescription: "The backend behind CertTrack", color: "#6db33f" },
  [SkillNames.OLLAMA]: { name: "nextjs", label: "Ollama", shortDescription: "LLMs running locally, no cloud", color: "#ffffff" },
  [SkillNames.FASTAPI]: { name: "tailwind", label: "FastAPI", shortDescription: "Python APIs, fast", color: "#009688" },
  [SkillNames.NODE]: { name: "nodejs", label: "Node.js", shortDescription: "JavaScript on the server", color: "#6cc24a" },
  [SkillNames.JAVA]: { name: "express", label: "Java", shortDescription: "Write once, run anywhere", color: "#f89820" },
  [SkillNames.POSTGRES]: { name: "postgres", label: "PostgreSQL", shortDescription: "Where the data lives", color: "#336791" },
  [SkillNames.CUDA]: { name: "mongodb", label: "NVIDIA CUDA", shortDescription: "Putting the GPU to work", color: "#76b900" },
  [SkillNames.GIT]: { name: "git", label: "Git", shortDescription: "Undo button for code", color: "#f1502f" },
  [SkillNames.GITHUB]: { name: "github", label: "GitHub", shortDescription: "Come see my repositories", color: "#ffffff" },
  [SkillNames.SQLITE]: { name: "prettier", label: "SQLite", shortDescription: "A whole database in one file", color: "#003b57" },
  [SkillNames.STREAMLIT]: { name: "npm", label: "Streamlit", shortDescription: "Python script in, web app out", color: "#ff4b4b" },
  [SkillNames.HF]: { name: "firebase", label: "Hugging Face", shortDescription: "Open models for everyone", color: "#ffd21e" },
  [SkillNames.PYTHON]: { name: "wordpress", label: "Python", shortDescription: "My main language", color: "#3776ab" },
  [SkillNames.LINUX]: { name: "linux", label: "Linux", shortDescription: "Ubuntu is home", color: "#ffffff" },
  [SkillNames.DOCKER]: { name: "docker", label: "Docker", shortDescription: "Works on my machine, and yours", color: "#2496ed" },
  [SkillNames.MYSQL]: { name: "nginx", label: "MySQL", shortDescription: "SELECT * FROM skills", color: "#4479a1" },
  [SkillNames.TENSORFLOW]: { name: "aws", label: "TensorFlow", shortDescription: "Deep learning at scale", color: "#ff6f00" },
  [SkillNames.SKLEARN]: { name: "vim", label: "scikit-learn", shortDescription: "Classic machine learning", color: "#f7931e" },
  [SkillNames.VERCEL]: { name: "vercel", label: "Vercel", shortDescription: "Push to main, live in seconds", color: "#ffffff" },
};

export type TimelineItem = {
  title: string;
  place: string;
  url: string;
  logo: string;
  period: string;
  description: string;
  /** Distinction shown as a gold badge next to the place. */
  honor?: string;
};

export const EXPERIENCE: TimelineItem[] = [
  {
    title: "Summer Intern",
    place: "Digicoser",
    url: "https://digicoser.com/",
    logo: "/assets/logos/digicoser.webp",
    period: "Jul 2026 - Aug 2026",
    description: "Engineered an idempotent synchronization pipeline from MaxStore to FleetPOS, guaranteeing replay-safe, consistent data transfer.",
  },
  {
    title: "Awarded Internship",
    place: "ACTIA Engineering Services",
    url: "https://www.actia.com/",
    logo: "/assets/logos/actia.webp",
    period: "October 2025",
    description: "Joined the Engineering Services division of the ACTIA Group, which designs embedded hardware and software solutions for the mobility and industry sectors.",
  },
];

export const EDUCATION: TimelineItem[] = [
  {
    title: "Data Science and AI",
    place: "École Polytechnique de Sousse",
    url: "https://www.polytecsousse.tn/",
    logo: "/assets/logos/polytechnique-seal.webp",
    period: "2023 - 2028",
    description: "Focused on Artificial Intelligence, Machine Learning, and Large Language Models (LLMs). Hands-on building intelligent Python models, RAG pipelines, and conversational agents.",
  },
  {
    title: "High School Diploma (Baccalauréat)",
    place: "Lycée Les Lumières Sousse",
    url: "https://lpl.tn/",
    logo: "/assets/logos/lumieres-crest.webp",
    period: "2022 - 2023",
    honor: "With honors",
    description: "Graduated with honors from a science-focused curriculum, building a solid foundation in Mathematics and Sciences.",
  },
];

export const ACHIEVEMENTS = [
  { title: "IEEE WIE ACT 4.0 Technical Challenge", badge: "4th Place", image: "/assets/awards/1765748484658.jpg", position: "center", description: "Built a full-stack app to help women in agriculture in Tunisia during the IEEE WIE ACT 4.0." },
  { title: "Innovate_For_Society_V7", badge: "2nd Place", image: "/assets/awards/1765310387653.jpg", position: "center 25%", description: "Finished in the top 2 at the healthcare-themed hackathon of the Forum de Convergence ENISo-Entreprises. Only shortlisted teams were accepted to compete." },
  { title: "AI Camera Challenge 2025", badge: "Selected Participant", image: "/assets/awards/1765102509130.jpg", position: "center", description: "Built a real-time smart parking locator app to reduce traffic congestion in urban areas. Entry was selective." },
  { title: "TSYP 13 SSCS Technical Challenge", badge: "3rd Place", image: "/assets/awards/tsyp13-sscs.jpg", position: "center", description: "Built DeepPulse with the EPS IEEE Student Branch: a wearable PCB that monitors vital signs, for the IEEE SSCS VitalWear challenge in Hammamet." },
];

export const themeDisclaimers = {
  light: [
    "Warning: Light mode emits a gazillion lumens of pure radiance!",
    "Caution: Light mode ahead! Please don't try this at home.",
    "Only trained professionals can handle this much brightness. Proceed with sunglasses!",
    "Brace yourself! Light mode is about to make everything shine brighter than your future.",
    "Flipping the switch to light mode... Are you sure your eyes are ready for this?",
  ],
  dark: [
    "Light mode? I thought you went insane... but welcome back to the dark side!",
    "Switching to dark mode... How was life on the bright side?",
    "Dark mode activated! Thanks you from the bottom of my heart, and my eyes too.",
    "Welcome back to the shadows. How was life out there in the light?",
    "Dark mode on! Finally, someone who understands true sophistication.",
  ],
};

