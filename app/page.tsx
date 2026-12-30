import type { ReactNode } from "react";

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

const stackGroups = [
  {
    title: "Used at work",
    description: "Tools from my data support experience.",
    items: ["Google Sheets", "Apps Script", "SQL / MySQL"],
  },
  {
    title: "Currently building with",
    description: "Web technologies I am learning by making projects.",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
  {
    title: "AI-assisted workflow",
    description: "How I plan, write, and review code.",
    items: ["Claude Code"],
  },
];

const projects = [
  {
    title: "NutriFlow",
    status: "Planned",
    description:
      "A concept for a supplement business management system, designed for Admin and Staff users. Development has not started yet.",
    listTitle: "Planned scope",
    items: ["Products", "Inventory", "Orders", "Sales reports"],
  },
  {
    title: "Developer Portfolio",
    status: "In progress",
    description:
      "The website you are viewing: a responsive, accessible homepage built with an AI-assisted workflow.",
    listTitle: "Built with",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
];

const aboutFacts = [
  { label: "Background", value: "Data support" },
  { label: "Focus", value: "Web applications and workflow automation" },
  { label: "Currently", value: "Building this portfolio" },
  { label: "Next", value: "NutriFlow" },
];

const experienceDetails = [
  "Worked with data in Google Sheets and SQL/MySQL.",
  "Worked on workflow automation with Apps Script.",
  "Handled basic IT troubleshooting.",
];

/* -------------------------------------------------------------------------- */
/* Shared styles and small components                                         */
/* -------------------------------------------------------------------------- */

const containerStyles = "mx-auto w-full max-w-6xl px-5 sm:px-8";

const buttonStyles =
  "inline-flex min-h-12 items-center justify-center rounded-[10px] px-4 sm:px-6 font-medium transition-colors";

const primaryButtonStyles = `${buttonStyles} bg-accent text-background hover:bg-accent/90`;

const secondaryButtonStyles = `${buttonStyles} border border-white/20 text-foreground hover:border-accent hover:text-accent`;

type SectionProps = {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
};

function Section({ id, title, intro, children }: SectionProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="scroll-mt-24 border-t border-white/10 py-20 lg:scroll-mt-16 lg:py-32"
    >
      <div className={containerStyles}>
        <h2
          id={headingId}
          className="text-3xl font-semibold tracking-tight text-foreground lg:text-[40px] lg:leading-tight"
        >
          {title}
        </h2>
        {intro && (
          <p className="mt-4 max-w-2xl leading-relaxed text-muted lg:text-lg">
            {intro}
          </p>
        )}
        <div className="mt-10 lg:mt-14">{children}</div>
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
    <header className="sticky top-0 z-10 border-b border-white/10 bg-background/85 backdrop-blur-md">
      <div
        className={`${containerStyles} flex flex-col lg:h-16 lg:flex-row lg:items-center lg:justify-between`}
      >
        <a
          href="#top"
          className="rounded-sm self-start pt-3 font-semibold text-foreground lg:self-auto lg:pt-0"
        >
          Supachai Chaisopha
        </a>
        <nav aria-label="Main">
          <ul className="flex flex-wrap justify-between gap-x-2 sm:justify-start sm:gap-x-8">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="rounded-sm inline-flex min-h-11 items-center text-[13px] text-foreground transition-colors min-[360px]:text-sm hover:text-accent"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

/** The three layers of the hero illustration, drawn from bottom to top. */
const heroLayers = [
  { label: "DATA", y: 350, fill: "#0E1F4D", stroke: "var(--accent-blue)" },
  { label: "AUTOMATION", y: 240, fill: "#10306B", stroke: "#38A5F0" },
  { label: "APPLICATION", y: 130, fill: "#12507F", stroke: "var(--accent)" },
];

function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 480 480"
      role="img"
      aria-label="Three stacked layers showing data at the base, automation in the middle, and an application on top"
      className="mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-lg"
    >
      <defs>
        <radialGradient id="hero-glow">
          <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="240" cy="240" r="240" fill="url(#hero-glow)" />

      {/* Lines connecting the layers */}
      <g stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 6">
        <line x1="70" y1="130" x2="70" y2="350" />
        <line x1="410" y1="130" x2="410" y2="350" />
      </g>

      {heroLayers.map(({ label, y, fill, stroke }) => (
        <g key={label}>
          {/* Side edge, which gives the layer its thickness */}
          <path
            d={`M70 ${y} L240 ${y + 85} L410 ${y} V${y + 14} L240 ${y + 99} L70 ${y + 14} Z`}
            fill={stroke}
            fillOpacity="0.45"
          />
          {/* Top surface */}
          <path
            d={`M240 ${y - 85} L410 ${y} L240 ${y + 85} L70 ${y} Z`}
            fill={fill}
            fillOpacity="0.92"
            stroke={stroke}
            strokeWidth="1.5"
          />
          <text
            x="240"
            y={y + 48}
            textAnchor="middle"
            fill="var(--foreground)"
            fontSize="15"
            className="font-mono"
          >
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Hero() {
  return (
    <section aria-labelledby="hero-heading">
      <div
        className={`${containerStyles} grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-28`}
      >
        <div>
          <p className="font-medium text-accent">AI-Assisted Developer</p>
          <h1
            id="hero-heading"
            className="mt-4 text-[40px] font-semibold leading-tight tracking-tight text-foreground lg:text-6xl lg:leading-[1.1]"
          >
            Supachai Chaisopha
          </h1>
          <p className="mt-6 max-w-xl leading-relaxed text-foreground lg:text-lg">
            I turn everyday data work into practical tools, using SQL, Apps
            Script, and AI-assisted development.
          </p>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <a href="#projects" className={primaryButtonStyles}>
              View Projects
            </a>
            <a href="#contact" className={secondaryButtonStyles}>
              Contact Me
            </a>
          </div>
        </div>
        <HeroIllustration />
      </div>
    </section>
  );
}

function TechnologyStack() {
  return (
    <Section
      id="stack"
      title="Technology Stack"
      intro="Grouped by how I actually use each tool."
    >
      <div className="grid gap-10 lg:grid-cols-3 lg:gap-12">
        {stackGroups.map((group) => (
          <div key={group.title}>
            <h3 className="text-xl font-semibold text-foreground">
              {group.title}
            </h3>
            <p className="mb-5 mt-2 leading-relaxed text-muted">
              {group.description}
            </p>
            <TagList items={group.items} />
          </div>
        ))}
      </div>
    </Section>
  );
}

function FeaturedProjects() {
  return (
    <Section id="projects" title="Featured Projects">
      <div className="grid gap-6 lg:grid-cols-2">
        {projects.map((project) => (
          <article
            key={project.title}
            className="rounded-2xl border border-white/10 bg-surface p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-2xl font-semibold text-foreground">
                {project.title}
              </h3>
              <p className="rounded-full border border-accent/40 px-3 py-1 text-sm text-accent">
                {project.status}
              </p>
            </div>
            <p className="mt-4 leading-relaxed text-foreground">
              {project.description}
            </p>
            <h4 className="mb-3 mt-8 text-sm font-medium text-muted">
              {project.listTitle}
            </h4>
            <TagList items={project.items} />
          </article>
        ))}
      </div>
    </Section>
  );
}

function About() {
  return (
    <Section id="about" title="About">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="max-w-2xl space-y-5 leading-relaxed text-foreground lg:col-span-7 lg:text-lg">
          <p>
            I started in data support, working with spreadsheets, databases, and
            workflow automation. That experience led me to building web
            applications.
          </p>
          <p>
            I am currently developing my skills in Next.js, React, TypeScript,
            and Tailwind CSS, with Claude Code as part of my development
            workflow.
          </p>
        </div>
        <dl className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-surface px-6 lg:col-span-5">
          {aboutFacts.map((fact) => (
            <div key={fact.label} className="py-4">
              <dt className="text-sm text-muted">{fact.label}</dt>
              <dd className="mt-1 text-foreground">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

function Experience() {
  return (
    <Section id="experience" title="Experience">
      <article className="border-l-2 border-accent pl-6 sm:pl-8">
        <h3 className="text-xl font-semibold text-foreground">Data Support</h3>
        <p className="mt-1 text-foreground">PN Infinity</p>
        <p className="mt-2 font-mono text-sm text-muted">
          Approximately 9 months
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
      intro="Email is the best way to reach me. You can also find me on GitHub."
    >
      <div className="flex flex-col gap-4 sm:flex-row">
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
      className="flex-1 bg-background text-foreground"
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-20 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-background"
      >
        Skip to main content
      </a>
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
