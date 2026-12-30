import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import portfolioScreenshot from "@/public/projects/portfolio.webp";
import { CharacterGuide } from "./character-guide";
import { HeroScene } from "./hero-scene";
import { MainNav } from "./main-nav";
import {
  containerStyles,
  primaryButtonStyles,
  secondaryButtonStyles,
} from "./shared-styles";
import { TiltCard } from "./tilt-card";

/* -------------------------------------------------------------------------- */
/* Content: edit the text of the page here                                    */
/* -------------------------------------------------------------------------- */

const EMAIL = "supachai.chaisopha64@gmail.com";
const GITHUB_URL = "https://github.com/Supachai-Chaisopha";

const navLinks = [
  { label: "Stack", href: "#stack" },
  { label: "Projects", href: "#projects" },
  { label: "About", href: "#about" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
];

// guideLine is what the character says when a visitor points at the card
const stackGroups = [
  {
    title: "Used at work",
    description: "Tools from my data support experience.",
    items: ["Google Sheets", "Google Apps Script", "SQL / MySQL"],
    guideLine: "I used these at work.",
  },
  {
    title: "Currently building with",
    description: "Web technologies I am learning by making projects.",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
    guideLine: "I'm learning these by building.",
  },
  {
    title: "AI-assisted workflow",
    description:
      "Used to plan, write, and understand code. I review and test the results myself.",
    items: ["Claude Code"],
    guideLine: "AI helps. I check the result.",
  },
];

/**
 * To show a finished project: put a screenshot in public/projects, import it
 * above, and add image, liveUrl, and codeUrl. Buttons appear by themselves.
 */
type Project = {
  title: string;
  status: string;
  description: string;
  listTitle: string;
  items: string[];
  guideLine: string;
  /** Only for projects that already exist */
  image?: { src: StaticImageData; alt: string };
  /** The working website, opened in a new tab */
  liveUrl?: string;
  codeUrl?: string;
  /** A page on this website that explains the project */
  story?: { href: string; label: string };
};

const projects: Project[] = [
  {
    title: "Developer Portfolio",
    status: "In progress",
    description:
      "This website, with an animated 3D character that guides visitors through the page. It is being developed with an AI-assisted workflow: I use AI to analyze requirements and write code, then read the code, test the site, and run lint and build checks myself.",
    listTitle: "Built with",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Three.js"],
    image: {
      src: portfolioScreenshot,
      alt: "The first screen of this website, with the 3D character waving between the name and the job title",
    },
    codeUrl: `${GITHUB_URL}/supachai-portfolio`,
    story: { href: "/making-of", label: "How I made the character" },
    guideLine: "You're looking at it right now!",
  },
  {
    title: "NutriFlow",
    status: "Planned",
    description:
      "A concept for a supplement business management system, designed for Admin and Staff users. Development has not started yet.",
    listTitle: "Planned scope",
    items: ["Products", "Inventory", "Orders", "Sales reports"],
    guideLine: "This one is still an idea.",
  },
];

const aboutFacts = [
  { label: "Education", value: "Computer Engineering, Naresuan University" },
  { label: "Background", value: "Data support and workflow automation" },
  { label: "Currently", value: "Building this portfolio" },
  { label: "Location", value: "Phitsanulok, Thailand" },
];

const experienceDetails = [
  "Worked on workflow automation with Google Apps Script.",
  "Worked with data in Google Sheets and SQL/MySQL, and with dashboards.",
  "Handled basic IT troubleshooting.",
];

/* -------------------------------------------------------------------------- */
/* Small components                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Where the character stands on large screens: above the content with space to
 * walk, above the right column, or beside the content.
 */
const guideStyles = {
  above: "lg:-bottom-14 lg:right-0 lg:h-80 lg:w-3/5",
  aboveRight: "lg:-bottom-14 lg:right-0 lg:h-80 lg:w-[42%]",
  beside: "lg:-bottom-6 lg:right-8 lg:h-[27rem] lg:w-[38%]",
};

type SectionProps = {
  id: string;
  title: string;
  intro?: string;
  guide?: keyof typeof guideStyles;
  children: ReactNode;
};

function Section({
  id,
  title,
  intro,
  guide = "above",
  children,
}: SectionProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="section-glow scroll-mt-24 border-t border-white/10 pb-20 pt-10 lg:scroll-mt-16 lg:pb-32 lg:pt-56"
    >
      <div className={`${containerStyles} relative`}>
        <div className={guide === "beside" ? "lg:max-w-[52%]" : "relative"}>
          {/* The character stands here; see character-guide.tsx */}
          <div
            data-guide={id}
            className={`guide-spot h-52 lg:absolute ${guideStyles[guide]}`}
          />
          <h2
            id={headingId}
            className="relative z-10 mt-6 text-3xl font-semibold tracking-tight text-foreground lg:mt-0 lg:text-[40px] lg:leading-tight"
          >
            {title}
          </h2>
          {intro && (
            <p className="relative z-10 mt-4 max-w-2xl leading-relaxed text-muted lg:max-w-lg lg:text-lg">
              {intro}
            </p>
          )}
        </div>
        <div className="relative z-10 mt-10 lg:mt-14">{children}</div>
      </div>
    </section>
  );
}

function TagList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5 font-mono text-sm text-foreground"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

/* -------------------------------------------------------------------------- */
/* Page sections                                                              */
/* -------------------------------------------------------------------------- */

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-background/85 backdrop-blur-md">
      <div
        className={`${containerStyles} flex flex-col lg:h-16 lg:flex-row lg:items-center lg:justify-between`}
      >
        <a
          href="#top"
          className="rounded-sm self-start pt-3 font-semibold text-foreground lg:self-auto lg:pt-0"
        >
          Supachai Chaisopha
        </a>
        <MainNav links={navLinks} />
      </div>
    </header>
  );
}

function Hero() {
  return (
    <HeroScene
      labelledBy="hero-heading"
      left={
        <>
          <p className="text-lg text-accent lg:text-xl">Hello! I&apos;m</p>
          <h1
            id="hero-heading"
            className="mt-2 text-[40px] font-semibold uppercase leading-[1.05] tracking-tight text-foreground xl:text-[52px] 2xl:text-6xl"
          >
            Supachai <br className="hidden lg:inline" />
            Chaisopha
          </h1>
        </>
      }
      right={
        <>
          <p className="font-semibold uppercase leading-[1.05] tracking-tight">
            <span className="block text-lg font-normal normal-case leading-normal tracking-normal text-accent lg:text-xl">
              AI-Assisted
            </span>{" "}
            <span className="mt-2 block bg-linear-to-r from-accent to-accent-blue bg-clip-text text-[40px] text-transparent xl:text-[52px] 2xl:text-6xl">
              Developer
            </span>
          </p>
          <p className="mx-auto mt-5 max-w-md leading-relaxed text-foreground lg:mx-0 lg:max-w-xs">
            Computer Engineering graduate with experience in data support and
            workflow automation, now building web applications with AI-assisted
            development.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center lg:flex-col lg:items-start lg:justify-start xl:flex-row">
            <a href="#projects" className={primaryButtonStyles}>
              View Projects
            </a>
            <a href="#contact" className={secondaryButtonStyles}>
              Contact Me
            </a>
          </div>
        </>
      }
    />
  );
}

function TechnologyStack() {
  return (
    <Section
      id="stack"
      title="Technology Stack"
      intro="Grouped by how I actually use each tool."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {stackGroups.map((group) => (
          <TiltCard
            key={group.title}
            className="p-6"
            guideLine={group.guideLine}
          >
            <h3 className="text-xl font-semibold text-foreground">
              {group.title}
            </h3>
            <p className="mb-5 mt-2 leading-relaxed text-muted">
              {group.description}
            </p>
            <TagList items={group.items} />
          </TiltCard>
        ))}
      </div>
    </Section>
  );
}

function ProjectDetails({ project }: { project: Project }) {
  const { title, status, description, listTitle, items, image } = project;
  const { liveUrl, codeUrl, story } = project;

  return (
    <div className={image && "grid gap-8 lg:grid-cols-2 lg:items-center"}>
      {image && (
        <Image
          src={image.src}
          alt={image.alt}
          sizes="(min-width: 1024px) 31rem, 100vw"
          className="h-auto w-full rounded-lg border border-white/10"
        />
      )}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-2xl font-semibold text-foreground">{title}</h3>
          <p className="rounded-full border border-accent/40 px-3 py-1 text-sm text-accent">
            {status}
          </p>
        </div>
        <p className="mt-4 max-w-2xl leading-relaxed text-foreground">
          {description}
        </p>
        <h4 className="mb-3 mt-6 text-sm font-medium text-muted">
          {listTitle}
        </h4>
        <TagList items={items} />
        {(liveUrl || codeUrl || story) && (
          <div className="mt-7 flex flex-wrap gap-3">
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener"
                className={primaryButtonStyles}
              >
                Open the website
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            {story && (
              <Link href={story.href} className={secondaryButtonStyles}>
                {story.label}
              </Link>
            )}
            {codeUrl && (
              <a href={codeUrl} className={secondaryButtonStyles}>
                View code on GitHub
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function FeaturedProjects() {
  return (
    <Section id="projects" title="Featured Projects">
      <div className="grid gap-6">
        {projects.map((project) => (
          <TiltCard
            key={project.title}
            as="article"
            className="p-6 sm:p-8"
            guideLine={project.guideLine}
          >
            <ProjectDetails project={project} />
          </TiltCard>
        ))}
      </div>
    </Section>
  );
}

function About() {
  return (
    <Section id="about" title="About" guide="aboveRight">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="max-w-2xl space-y-5 leading-relaxed text-foreground lg:col-span-7 lg:text-lg">
          <p>
            I am a Computer Engineering graduate from Naresuan University. In my
            data support role, I worked with spreadsheets, databases, and
            dashboards.
          </p>
          <p>
            I am now building web applications with AI as part of my process. I
            plan before coding, read the code AI generates, ask about anything I
            do not understand, and test the result myself.
          </p>
        </div>
        <TiltCard
          className="px-6 lg:col-span-5"
          guideLine="These are the short facts."
        >
          <dl className="divide-y divide-white/10">
            {aboutFacts.map((fact) => (
              <div key={fact.label} className="py-4">
                <dt className="text-sm text-muted">{fact.label}</dt>
                <dd className="mt-1 text-foreground">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </TiltCard>
      </div>
    </Section>
  );
}

function Experience() {
  return (
    <Section id="experience" title="Experience" guide="beside">
      <article className="border-l-2 border-accent pl-6 sm:pl-8 lg:max-w-[56%]">
        <h3 className="text-xl font-semibold text-foreground">Data Support</h3>
        <p className="mt-1 text-foreground">PN Infinity Co., Ltd.</p>
        <p className="mt-2 font-mono text-sm text-muted">
          August 2025 – April 2026 (approximately 9 months)
        </p>
        <ul className="mt-6 list-disc space-y-3 pl-5 leading-relaxed text-foreground marker:text-accent">
          {experienceDetails.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      </article>
    </Section>
  );
}

function Contact() {
  return (
    <Section
      id="contact"
      title="Let's build something useful."
      guide="beside"
      intro="I am looking for an AI-Assisted Developer role in Phitsanulok, Thailand. Email is the best way to reach me."
    >
      <div className="flex flex-col gap-4 sm:flex-row lg:max-w-[56%]">
        <a
          href={`mailto:${EMAIL}`}
          className={`${primaryButtonStyles} break-all text-sm min-[360px]:text-base`}
        >
          {EMAIL}
        </a>
        <a href={GITHUB_URL} className={secondaryButtonStyles}>
          GitHub profile
        </a>
      </div>
    </Section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10 py-8 text-sm text-muted">
      <p className={containerStyles}>
        Supachai Chaisopha, AI-Assisted Developer
      </p>
    </footer>
  );
}

export default function Home() {
  return (
    <div
      id="top"
      className="relative isolate flex-1 bg-background text-foreground"
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-60 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-background"
      >
        Skip to main content
      </a>
      <CharacterGuide />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <TechnologyStack />
        <FeaturedProjects />
        <About />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
