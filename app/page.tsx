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
    items: ["Google Sheets", "Google Apps Script", "SQL / MySQL"],
  },
  {
    title: "Currently building with",
    description: "Web technologies I am learning by making projects.",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
  {
    title: "AI-assisted workflow",
    description:
      "Used to plan, write, and understand code. I review and test the results myself.",
    items: ["Claude Code"],
  },
];

const projects = [
  {
    title: "Developer Portfolio",
    status: "In progress",
    description:
      "This website is being developed with an AI-assisted workflow. I use AI to analyze requirements and write code, then read the code, test the site, and run lint and build checks myself.",
    listTitle: "Built with",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
  {
    title: "NutriFlow",
    status: "Planned",
    description:
      "A concept for a supplement business management system, designed for Admin and Staff users. Development has not started yet.",
    listTitle: "Planned scope",
    items: ["Products", "Inventory", "Orders", "Sales reports"],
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

/*
 * Layer patterns are drawn flat on a 100 x 100 square. HeroIllustration then
 * tilts that square to match the top surface of a layer.
 */

/** A grid with a few filled cells, like a spreadsheet. */
function DataPattern() {
  return (
    <>
      <path
        d="M0 20H100 M0 40H100 M0 60H100 M0 80H100 M20 0V100 M40 0V100 M60 0V100 M80 0V100"
        stroke="var(--foreground)"
        strokeOpacity="0.16"
        strokeWidth="0.5"
      />
      <path
        d="M60 0H80V20H60Z M80 20H100V40H80Z M0 60H20V80H0Z M20 80H40V100H20Z"
        fill="var(--accent-blue)"
        fillOpacity="0.28"
      />
    </>
  );
}

/** Connected steps, like a workflow. */
function AutomationPattern() {
  const nodes = [
    [88, 38],
    [88, 22],
    [56, 22],
    [56, 56],
    [22, 56],
    [22, 88],
    [38, 88],
  ];

  return (
    <>
      <path
        d="M88 38V22H56V56H22V88H38"
        stroke="var(--foreground)"
        strokeOpacity="0.35"
        strokeWidth="0.7"
      />
      {nodes.map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          cx={x}
          cy={y}
          r="2.2"
          fill="var(--accent)"
          fillOpacity="0.7"
        />
      ))}
    </>
  );
}

/** The outline of a simple app window. */
function ApplicationPattern() {
  return (
    <g stroke="var(--foreground)" strokeOpacity="0.4" strokeWidth="0.7">
      <rect x="10" y="10" width="50" height="50" rx="3" />
      {/* Title bar, sidebar, and lines of content */}
      <path d="M10 20H60 M24 20V60 M30 29H53 M30 37H53 M30 45H44" />
      <path d="M15 15H16 M20 15H21" strokeLinecap="round" strokeWidth="1.6" />
    </g>
  );
}

/** The three layers of the hero illustration, drawn from bottom to top. */
const heroLayers = [
  {
    label: "DATA",
    y: 350,
    fill: "#0E1F4D",
    stroke: "var(--accent-blue)",
    pattern: <DataPattern />,
  },
  {
    label: "AUTOMATION",
    y: 240,
    fill: "#10306B",
    stroke: "#38A5F0",
    pattern: <AutomationPattern />,
  },
  {
    label: "APPLICATION",
    y: 130,
    fill: "#12507F",
    stroke: "var(--accent)",
    pattern: <ApplicationPattern />,
  },
];

function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 480 480"
      role="img"
      aria-label="Three stacked layers showing data at the base, automation in the middle, and an application on top"
      fill="none"
      className="mx-auto w-full max-w-xs sm:max-w-sm lg:max-w-lg"
    >
      <defs>
        <radialGradient id="hero-glow">
          <stop offset="0%" stopColor="var(--accent-blue)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--accent-blue)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-shadow">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.75" />
          <stop offset="55%" stopColor="#000000" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        {/* Light from the upper right, shade toward the lower left */}
        <linearGradient id="hero-light" x1="1" y1="0" x2="0" y2="1">
          <stop offset="10%" stopColor="var(--foreground)" stopOpacity="0.22" />
          <stop offset="55%" stopColor="var(--foreground)" stopOpacity="0" />
          <stop offset="55%" stopColor="var(--background)" stopOpacity="0" />
          <stop offset="100%" stopColor="var(--background)" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id="hero-edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
          <stop offset="75%" stopColor="var(--accent)" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.4" />
        </linearGradient>
      </defs>

      <circle cx="240" cy="240" r="240" fill="url(#hero-glow)" />

      {/* Lines connecting the layers */}
      <g stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 6">
        <line x1="70" y1="130" x2="70" y2="350" />
        <line x1="410" y1="130" x2="410" y2="350" />
      </g>

      {heroLayers.map(({ label, y, fill, stroke, pattern }) => {
        const topSurface = `M240 ${y - 85} L410 ${y} L240 ${y + 85} L70 ${y} Z`;

        return (
          <g key={label}>
            {/* Soft shadow, shifted left because the light is on the right */}
            <ellipse
              cx="228"
              cy={y + 62}
              rx="165"
              ry="82"
              fill="url(#hero-shadow)"
            />
            {/* Left side in shade, right side in light */}
            <path
              d={`M70 ${y} L240 ${y + 85} V${y + 99} L70 ${y + 14} Z`}
              fill={stroke}
              fillOpacity="0.25"
            />
            <path
              d={`M410 ${y} L240 ${y + 85} V${y + 99} L410 ${y + 14} Z`}
              fill={stroke}
              fillOpacity="0.65"
            />
            {/* Top surface: base color, then light and shade */}
            <path d={topSurface} fill={fill} fillOpacity="0.94" />
            <path
              d={topSurface}
              fill="url(#hero-light)"
              stroke={stroke}
              strokeOpacity="0.55"
            />
            <g transform={`matrix(1.7 0.85 -1.7 0.85 240 ${y - 85})`}>
              {pattern}
            </g>
            {/* Highlight on the upper-right edge */}
            <path
              d={`M240 ${y - 85} L410 ${y}`}
              stroke="url(#hero-edge)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* The SVG shrinks on small screens, so the label starts larger */}
            <text
              x="240"
              y={y + 44}
              textAnchor="middle"
              fill="var(--foreground)"
              className="font-mono text-[21px] font-medium sm:text-[17px] lg:text-[15px]"
            >
              {label}
            </text>
          </g>
        );
      })}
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
            Computer Engineering graduate with experience in data support and
            workflow automation, now building web applications with AI-assisted
            development.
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
      intro="I am looking for an AI-Assisted Developer role in Phitsanulok, Thailand. Email is the best way to reach me."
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
