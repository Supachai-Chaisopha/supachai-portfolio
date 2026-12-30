# Supachai Chaisopha | Developer Portfolio

The personal portfolio of Supachai Chaisopha, an AI-Assisted Developer based in Phitsanulok, Thailand. It presents my background, technical skills, and approach to development.

**Status:** In progress

## About Me

I am a Computer Engineering graduate from Naresuan University with approximately 9 months of Data Support experience. I am now building web applications with AI-assisted development.

## Portfolio Features

- Dark navy and cyan visual theme
- Animated 3D character that walks, presents, thinks, and greets visitors as they scroll
- Interactive hero with orbiting rings and particles, and cards that tilt toward the mouse
- Responsive layout for mobile and desktop
- Semantic HTML, visible keyboard focus, and a button that turns all motion off
- Sections for technology stack, projects, about, experience, and contact

## Tech Stack

| Category | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI library | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| 3D | Three.js |
| Fonts | Geist and Geist Mono, from Google Fonts |
| Code quality | ESLint |

## AI-Assisted Development Workflow

I use Claude Code as a development assistant and remain responsible for the result:

1. **Plan:** Analyze requirements and plan before coding.
2. **Build:** Use Claude Code to help generate and modify code.
3. **Understand:** Read the generated code and ask AI to explain anything unfamiliar.
4. **Test:** Personally inspect and test the website.
5. **Check:** Run ESLint and a production build to catch errors.

## Getting Started

You need [Node.js](https://nodejs.org) 20.19 or later (an LTS version is recommended) and npm.

```bash
git clone https://github.com/Supachai-Chaisopha/supachai-portfolio.git
cd supachai-portfolio
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Check the code with ESLint |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |

## Project Structure

```text
supachai-portfolio/
├── app/
│   ├── character-acts.ts       # What the character does in each section
│   ├── character-guide.tsx     # Moves the character through the page while scrolling
│   ├── character-model.ts      # Loads and draws the 3D character with Three.js
│   ├── globals.css             # Theme colors and global styles
│   ├── hero-scene.tsx          # Hero layout, rings, and particles
│   ├── layout.tsx              # Root layout, fonts, and metadata
│   ├── main-nav.tsx            # Menu that highlights the current section
│   ├── motion.ts               # Shared motion on/off setting
│   ├── opengraph-image.png     # Picture shown when the link is shared
│   ├── page.tsx                # Homepage content and sections
│   └── tilt-card.tsx           # Card that tilts toward the mouse
├── public/              # Static assets, including the 3D character and project images
├── eslint.config.mjs    # ESLint configuration
├── next.config.ts       # Next.js configuration
├── package.json         # Scripts and dependencies
└── tsconfig.json        # TypeScript configuration
```

## Contact

- **Email:** [supachai.chaisopha64@gmail.com](mailto:supachai.chaisopha64@gmail.com)
- **GitHub:** [Supachai-Chaisopha](https://github.com/Supachai-Chaisopha)
