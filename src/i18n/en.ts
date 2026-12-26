// English text. es.ts must have exactly the same shape.
// Text in [SQUARE BRACKETS] is a placeholder waiting for real content.

export default {
  meta: {
    title: "Ariel Navas — Full-Stack Developer & Technical Lead",
    description:
      "Portfolio of Ariel Navas, full-stack developer and technical lead in Ambato, Ecuador. Institutional and web software with React, Node.js, Django, Oracle and Docker.",
  },
  menu: "Menu",
  // Each key is the id of a section on the home page
  nav: {
    top: "home",
    about: "about",
    experience: "experience",
    projects: "projects",
    pipeline: "pipeline",
    contact: "contact",
  },
  hero: {
    role: "Full-stack dev // technical lead // builder",
    lead: "I build software of all kinds, from the back end to the interface people actually touch. Ideas in, working systems out.",
    profile: {
      role: "Full-Stack Developer",
      works_at: "Universidad Indoamérica",
      degree: "B.Eng. Software Engineering, UTA",
      location: "Ambato, Ecuador",
      stack: "React · NestJS · Django · Oracle · Docker",
    },
    viewProjects: "view projects",
    downloadCv: "download cv",
    cvUrl: "https://drive.google.com/file/d/1MgLHvxqO3Ilc0G5gEttKo9Oyj2RzBgci/view?usp=sharing",
    status: "SYSTEM ONLINE · available 24/7",
    modelAlt: "3D model of Ariel typing code at a desk",
    modelHint: "drag to rotate",
  },
  // Console under the 3D model (scripts/console.ts)
  console: {
    label: "Console: type a command",
    welcome: "\nType help, or /ask to talk to my AI.",
    placeholder: "type here",
    askPlaceholder: "your question",
    help: {
      ls: "list files",
      "cat <file>": "read a file",
      "grep <word>": "search in all files",
      whoami: "quick profile",
      neofetch: "profile with logo",
      github: "open my GitHub",
      history: "past commands",
      clear: "clear the screen",
      "/ask": "ask my AI about me",
    },
    notFound: "command not found. Try help",
    noFile: "no such file. Try ls",
    noMatches: "no matches",
    grepUsage: "usage: grep <word>",
    sudo: "Nice try. This incident will be reported to Ariel.",
    askIntro: "Hi, I am Ariel's AI. Ask me about experience, projects or skills.\nType exit to go back to the console.",
    thinking: "thinking...",
    tooMany: "Too many questions for now. Try again later.",
    askError: "The AI is not available right now. The contact section always works.",
  },
  about: {
    title: "about",
    degrees: [
      {
        year: "2026 — Present",
        degree: "Master's Degree in Artificial Intelligence",
        university: "Universidad Internacional de Valencia (VIU)",
      },
      {
        year: "2026",
        degree: "Software Engineering",
        university: "Universidad Técnica de Ambato",
      },
      {
        year: "2021",
        degree: "Institutional English Proficiency",
        university: "Universidad Técnica de Ambato",
      },
    ],
    learning: "DevOps: because great code deserves great infrastructure.",
    closing:
      "I am all ears: good ideas can come from anywhere. Time zones? No problem. I am here to work and collaborate.",
  },
  experience: {
    title: "experience",
    jobs: [
      {
        date: "Feb 2026 — now",
        role: "Full-Stack Developer",
        company: "Universidad Indoamérica",
        text: "I lead and build the university's institutional software: the Academic Management System (SGA), the Indoamérica Management System (SGI) and the infrastructure behind them.",
      },
      {
        date: "Dec 2024 — May 2025",
        role: "Full-Stack Developer",
        company: "Empresa Eléctrica Ambato",
        text: "Built and shipped new features for enterprise systems on Oracle technologies.",
      },
      {
        date: "Feb — Aug 2024",
        role: "Systems Analyst & Developer",
        company: "Plasticaucho Industrial",
        text: "Designed, developed and maintained enterprise systems in SAP ABAP.",
      },
      {
        date: "Dec 2023 — Feb 2024",
        role: "Web Developer",
        company: "UTA Comunicación",
        text: "Led the refactor of the university's official website in Joomla.",
      },
    ],
    brand: {
      name: "UtkaSoft",
      text: "My own small venture. It was born to help companies and individuals build custom software. I want it to grow, create jobs and leave a mark.",
      cta: "tell me your idea",
    },
  },
  projects: {
    title: "projects",
    descriptions: {
      "ambato-muevete": "A project that makes the bus routes and lines of the city of Ambato easier to know, built on the GTFS transit standard.",
      "ep-ema": "Real-time monitoring of the lighting in the market halls of the Ambato Wholesale Market.",
      chaskipass: "Fleet management SaaS for bus companies: ticketing, routing and optimisation.",
      osmopurif: "Website for a water purification and bottling business.",
      clarksburg: "Website for a Pre-K and childcare centre.",
    },
    links: { code: "code", live: "live" },
    screenshot: "Screenshot of",
    private: "repo: private",
    showAll: "see more",
    showLess: "see less",
    more: "more on github",
  },
  pipeline: {
    title: "how i ship",
    steps: {
      code: "React + Vite · NestJS",
      git: "push to GitHub",
      build: "Docker images",
      vps: "own server · compose",
      web: "domain + subdomain",
      data: "Postgres container",
    },
    text: "One container per responsibility, all projects side by side on my own VPS. Open the live 3D version: packets deploy left to right, requests flow back from the browser.",
    cta: "launch 3d flow",
    close: "close 3d flow",
    // Longer text per stage, shown in the 3D flow
    details: {
      code: "Front end in React with Vite, API in NestJS, all in TypeScript.",
      git: "Every change is committed and pushed. The repository is the single source of truth.",
      build: "Each part becomes its own image: one container per responsibility.",
      vps: "My own VPS. A docker-compose file in the root folder runs all my projects side by side.",
      web: "A domain and subdomains route visitors to the right container, straight to the browser.",
      data: "The database runs in its own container next to the API.",
    },
    flow: {
      on: "Flow: on",
      off: "Flow: off",
      reset: "Reset view",
      hint: "drag · hover · click",
      stageLabel:
        "Interactive 3D diagram of the deploy pipeline. Use left and right arrow keys to move between stages; the stage list below has the same content.",
      fallback: "3D view unavailable on this device. The stage list below has the full pipeline.",
    },
  },
  contact: {
    title: "contact",
    lead: "Ready to take your project to the next level? Write to me and let us figure it out.",
    window: "mail — new message",
    name: "name",
    namePlaceholder: "your name",
    email: "email",
    emailPlaceholder: "you@domain.com",
    message: "message",
    messagePlaceholder: "what are we building?",
    send: "send --message",
    reply: "Reply in 5 hours max",
  },
};
