import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import firstModel from "@/public/making-of/2-first-model.webp";
import movement from "@/public/making-of/5-movement.webp";
import picture from "@/public/making-of/1-picture.webp";
import skeleton from "@/public/making-of/4-skeleton.webp";
import triangles from "@/public/making-of/3-triangles.webp";
import { CharacterViewer } from "../character-viewer";
import { containerStyles, primaryButtonStyles } from "../shared-styles";

const title = "How I made the 3D character";
const description =
  "From one picture to an animated 3D character on the web: the steps, the tools, and what AI did.";

export const metadata: Metadata = {
  title: `${title} | Supachai Chaisopha`,
  description,
  openGraph: {
    type: "article",
    title,
    description,
    // The same picture as the homepage, app/opengraph-image.png
    images: { url: "/opengraph-image.png", width: 1200, height: 630 },
  },
};

const steps = [
  {
    title: "Start with one picture",
    text: "Everything began with one picture of my avatar. The arms were moved away from the body first, so that a 3D tool can tell the arms and the jacket apart.",
    tools: "Picture editing with code",
    image: picture,
    alt: "Front view of the avatar in a black suit, with the arms held away from the body",
  },
  {
    title: "Turn it into 3D",
    text: "I used TRELLIS.2, a free AI tool, to generate a 3D model from the picture. The shape was good, but it was only a statue: 292,984 triangles, no skeleton, and wrong colors in some places.",
    tools: "TRELLIS.2",
    image: firstModel,
    alt: "The first generated 3D model, with dark and uneven colors",
  },
  {
    title: "Make it light and clean",
    text: "The surface was rebuilt with 46,865 triangles, about six times fewer. Colors were cleaned, and parts that nobody can see were removed.",
    tools: "Blender, controlled by Python scripts",
    image: triangles,
    alt: "The rebuilt model shown as a net of small triangles",
  },
  {
    title: "Add a skeleton",
    text: "A skeleton with 53 joints moves the body, including every finger. The jacket hangs from the waist, so it does not stretch when the legs move.",
    tools: "Blender",
    image: skeleton,
    alt: "A see-through model with its skeleton, raising one hand",
  },
  {
    title: "Teach it to move",
    text: "Walking, standing, and talking come from Mesh2Motion, a free animation library. The wai, wave, presenting, and thinking moves were made with code for this character.",
    tools: "Mesh2Motion (CC0) and JavaScript",
    image: movement,
    alt: "The finished character greeting with a wai",
  },
];

const roles = [
  {
    title: "What I did",
    items: [
      "Chose the goal and the look of the character",
      "Generated the first 3D model",
      "Looked at each version and decided what to improve",
    ],
  },
  {
    title: "What Claude Code did",
    items: [
      "Wrote the Blender and animation scripts",
      "Wrote the code that draws the character",
      "Tested the page at several screen sizes",
    ],
  },
];

export default function MakingOf() {
  return (
    <div className="section-glow relative isolate flex-1 bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-background/85 backdrop-blur-md">
        <div
          className={`${containerStyles} flex min-h-16 items-center justify-between gap-4`}
        >
          <span className="font-semibold">Supachai Chaisopha</span>
          <Link
            href="/#projects"
            className="rounded-sm inline-flex min-h-11 items-center text-sm transition-colors hover:text-accent"
          >
            <span aria-hidden="true">←&nbsp;</span>Back to portfolio
          </Link>
        </div>
      </header>

      <main className={`${containerStyles} py-14 lg:py-20`}>
        <p className="text-accent">Behind the scenes</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight lg:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl leading-relaxed text-muted lg:text-lg">
          My first version was a flat picture that moved. The hands looked
          unnatural, and the moves looked silly. So I looked at how professional
          developers do it, and started again with a real 3D model.
        </p>

        <section aria-labelledby="try-heading" className="mt-14">
          <h2
            id="try-heading"
            className="mb-6 text-2xl font-semibold lg:text-3xl"
          >
            Try it yourself
          </h2>
          <CharacterViewer />
        </section>

        <section aria-labelledby="steps-heading" className="mt-20">
          <h2 id="steps-heading" className="text-2xl font-semibold lg:text-3xl">
            Five steps
          </h2>
          <ol className="mt-8 space-y-14 lg:space-y-20">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="grid items-center gap-6 sm:grid-cols-2 lg:gap-16"
              >
                <Image
                  src={step.image}
                  alt={step.alt}
                  sizes="(min-width: 640px) 26rem, 100vw"
                  className={`mx-auto h-auto w-full max-w-sm rounded-2xl border border-white/10 ${
                    index % 2 ? "sm:order-last" : ""
                  }`}
                />
                <div>
                  <p aria-hidden="true" className="font-mono text-accent">
                    {index + 1} / {steps.length}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold lg:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-4 max-w-prose leading-relaxed">
                    {step.text}
                  </p>
                  <p className="mt-4 text-sm text-muted">
                    Made with: {step.tools}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="web-heading" className="mt-20 max-w-2xl">
          <h2 id="web-heading" className="text-2xl font-semibold lg:text-3xl">
            Then it had to work on the web
          </h2>
          <p className="mt-5 leading-relaxed">
            The file went from 13.9 MB to 1.6 MB, with the skeleton and seven
            animations included. Three.js draws the character live in the
            browser. The face still comes from the original picture, so it looks
            like my avatar, and the eyes can blink and follow the mouse.
          </p>
        </section>

        <section aria-labelledby="roles-heading" className="mt-20">
          <h2 id="roles-heading" className="text-2xl font-semibold lg:text-3xl">
            Who did what
          </h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {roles.map((role) => (
              <div
                key={role.title}
                className="rounded-2xl border border-white/10 bg-surface p-6"
              >
                <h3 className="text-lg font-semibold">{role.title}</h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed marker:text-accent">
                  {role.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <Link href="/#projects" className={`${primaryButtonStyles} mt-14`}>
          Back to portfolio
        </Link>
      </main>
    </div>
  );
}
