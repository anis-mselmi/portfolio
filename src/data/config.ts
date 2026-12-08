const config = {
  title: "Anis Mselmi | Data Science and Software Engineering Student",
  role: "Data Science and Software Engineering Student",
  description: {
    long: "A Data Engineering student, specializing in Ubuntu and LLMs, but also building RAG pipelines, computer vision systems, and Spring Boot apps.",
    short: "Data Science and Software Engineering student building LLM, computer vision and Spring Boot projects.",
  },
  keywords: ["Anis Mselmi", "Data Science", "Software Engineering", "AI", "Computer Vision", "RAG", "LLMs", "Spring Boot", "Python", "Java", "Sousse", "Tunisia"],
  author: "Anis Mselmi",
  email: "anismselmi490@gmail.com",
  site: "https://anismselmi.com",
  /** Repository behind the stars button in the header. */
  githubUsername: "anis-mselmi",
  githubRepo: "portfolio",
  resume: "/assets/Anis_Mselmi_CV.pdf",
  get ogImg() {
    return this.site + "/assets/seo/og-image.png";
  },
  social: {
    linkedin: "https://www.linkedin.com/in/anis-mselmi/",
    github: "https://github.com/anis-mselmi",
    x: "https://x.com/anismsell",
    instagram: "https://www.instagram.com/anis_mselmi/",
  },
};
export { config };
