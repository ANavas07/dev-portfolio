// Everything that is the same in every language: names, links, tech.
// Translated text lives in src/i18n/.

export const site = {
  name: "Ariel Navas",
  email: "arielnavas05@gmail.com",
  github: "https://github.com/ANavas07",
  brandUrl: "#contact", // TODO: UtkaSoft's website, once it has one
};

export const socials = [
  { icon: "GitHub", label: "github", handle: "@ANavas07", href: site.github },
  { icon: "LinkedIn", label: "linkedin", handle: "navasariel", href: "https://www.linkedin.com/in/navasariel/" },
  { icon: "Instagram", label: "instagram", handle: "alejandro.n7", href: "https://www.instagram.com/alejandro.n7" },
  { icon: "Email", label: "email", handle: site.email, href: `mailto:${site.email}` },
] as const;

export const marquee = ["React", "Node.js", "TypeScript", "Django", "Docker", "Oracle", "SQL", "Java", "Linux"];

export const stack = {
  languages: ["TypeScript", "JavaScript", "Python", "Dart", "Java", "SQL"],
  frontend: ["React", "Angular"],
  mobile: ["Flutter"],
  backend: ["NestJS", "Django"],
  data: ["Oracle", "SQL Server", "PostgreSQL"],
  devops: ["Docker", "Linux"],
};

// Newest first: the page shows the first 4, the rest open with "see more".
// `link` decides the label under the card: "code", "live" or no link (private repo).
// `screenshot` is a file in src/assets/projects/.
export const projects = [
  {
    id: "ambato-muevete",
    name: "Ambato Muévete",
    screenshot: "ambatomuevete.png",
    tech: ["NestJS", "React", "TypeScript", "PostgreSQL"],
    link: "live",
    href: "#"
  },
  {
    id: "ep-ema",
    name: "EP-EMA Lighting Control",
    screenshot: "epema.png",
    tech: ["Flutter", "Node.js", "TypeScript", "MySQL"],
  },
  {
    id: "chaskipass",
    name: "ChaskiPass",
    screenshot: "chaskipass.png",
    tech: ["React", "TypeScript", "Node.js", "MySQL", "Vercel"],
    link: "code",
    href: "https://github.com/ANavas07/ChaskiPass_Project",
  },
  {
    id: "osmopurif",
    name: "Osmopurif",
    screenshot: "osmopurif.png",
    tech: ["WordPress", "MySQL", "Hostinger"],
    link: "live",
    href: "https://purificadoresecuador.com.ec/osmo/",
  },
  {
    id: "clarksburg",
    name: "Clarksburg Academy",
    screenshot: "clarksburg.png",
    tech: ["WordPress", "MySQL", "Hostinger"],
    link: "live",
    href: "https://clarksburgacademypre-kchildcare.com/",
  },
] as const;

// `stack` is only shown in the 3D flow (DeployFlow.astro).
export const pipeline = [
  { id: "code", name: "CODE", icon: "React", stack: ["React", "Vite", "NestJS", "TypeScript"] },
  { id: "git", name: "GIT", icon: "GitHub", stack: ["Git", "GitHub"] },
  { id: "build", name: "BUILD", icon: "Docker", stack: ["Docker", "Dockerfile"] },
  { id: "vps", name: "VPS", icon: "Linux", stack: ["Linux", "Docker Compose"] },
  { id: "web", name: "WEB", icon: "Web", stack: ["Domain", "Subdomain", "HTTP"] },
] as const;

// Extra stage of the 3D flow: the database sits beside the VPS, off the main line.
export const dataNode = { id: "data", name: "DATA", icon: "Database", stack: ["PostgreSQL"] } as const;
