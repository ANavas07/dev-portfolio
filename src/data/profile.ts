// Ariel's profile as plain-text files. The hero console reads them with `cat`,
// and the AI behind /ask uses them as its facts, so both always say the same.
import { useTranslations } from "../i18n";
import { projects, socials, stack } from "./site";

export function profileFiles(lang: string | undefined): Record<string, string> {
  const t = useTranslations(lang);

  return {
    "about.md": `${t.hero.lead}\n\n${t.about.closing}`,
    "profile.txt": Object.entries(t.hero.profile).map(([key, value]) => `${key}: ${value}`).join("\n"),
    "education.log": [
      ...t.about.degrees.map((dg) => `${dg.year}\n${dg.degree}\n${dg.university}`),
      t.about.learning,
    ].join("\n\n"),
    "experience.log": t.experience.jobs.map((job) => `${job.date}\n${job.role} @ ${job.company}\n${job.text}`).join("\n\n"),
    "utkasoft.md": `# ${t.experience.brand.name}\n${t.experience.brand.text}`,
    "projects.md": projects
      .map((project) => {
        const link = "href" in project ? `\n${project.href}` : "";
        return `# ${project.name}\n${t.projects.descriptions[project.id]}\n${project.tech.join(", ")}${link}`;
      })
      .join("\n\n"),
    "stack.json": Object.entries(stack).map(([group, techs]) => `${group}: ${techs.join(", ")}`).join("\n"),
    "pipeline.md": Object.values(t.pipeline.details).join("\n"),
    "contact.txt": socials.map((social) => `${social.label}: ${social.handle}`).join("\n"),
  };
}
