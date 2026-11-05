# Portfolio Website (Next.js)

My personal portfolio, version 1: a fast, minimal site with a home page, an about timeline, a skills overview, a project gallery and a small blog. It is built with Next.js and Tailwind CSS and every page is rendered to static HTML at build time.

**[Live demo](https://my-portfolio-five-xi-13.vercel.app)** · The second version, built with Django and a database, is in [`django-portfolio`](https://github.com/mischhart-bsc/django-portfolio).

<p>
  <img src="https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white" alt="Next.js">
  <img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white" alt="Vercel">
</p>

<p align="center">
  <img src="screenshots/01_home.png" width="90%" alt="Home page with the headline 'Hi, I'm Mischa Hartmann' and two buttons">
</p>

## Pages

| Page | URL | Content |
|---|---|---|
| **Home** | `/` | Headline, a one-line pitch and buttons to the projects and the about page. |
| **About** | `/about` | A portrait next to a timeline of my education. |
| **Experience** | `/experience` | Eight skill cards (Python, C++, R, SQL, MongoDB, Neo4j, Data Visualization, Website Building), each with a description and tags. |
| **Projects** | `/projects` | Four project cards with a short description and technology tags. |
| **Blog** | `/blog` | A list of posts. It currently holds one post, at `/blog/motivation-letter`. |

The navigation bar highlights the page you are on. The cards lift slightly on hover.

### About

<p align="center">
  <img src="screenshots/02_about.png" width="90%" alt="About page with a portrait and a three-step education timeline">
</p>

### Experience

<p align="center">
  <img src="screenshots/03_experience.png" width="90%" alt="Experience page with skill cards for Python, C++, R and SQL">
</p>

### Projects

<p align="center">
  <img src="screenshots/04_projects.png" width="90%" alt="Projects page with four project cards and technology tags">
</p>

## How it is built

- **Next.js App Router.** Each page is a folder under `app/` with a `page.tsx`. A shared `layout.tsx` adds the navigation bar to every page.
- **Three small components.** `Navbar` (active link via `usePathname`), `Container` (centred column, max width 56 rem) and `ProjectCard` (title, description, tags, link). The projects and the skills pages both use `ProjectCard`.
- **Content as data.** The skills, projects and timeline entries are plain arrays at the top of each page file and are rendered with `map`. To add a project, add one object to the array in `app/projects/page.tsx`.
- **Styling.** Tailwind CSS 4 utility classes, no custom component CSS.
- **Static output.** `next build` prerenders all seven routes as static content, so the site can be hosted on Vercel or any other platform that supports Next.js.

## Run it yourself

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. To check a production build:

```bash
npm run build
npm start
```

`npm run lint` runs ESLint.

## Repository structure

```
.
├── app/
│   ├── layout.tsx                # Page shell with the navigation bar
│   ├── page.tsx                  # Home
│   ├── about/page.tsx
│   ├── experience/page.tsx
│   ├── projects/page.tsx
│   ├── blog/page.tsx
│   ├── blog/motivation-letter/page.tsx
│   └── globals.css               # Tailwind import and base styles
├── components/                   # Navbar, Container, ProjectCard
├── public/                       # Portrait and static assets
├── screenshots/                  # Images used in this README
└── package.json
```

## Known limitations

- **Project and skill cards are not linked yet.** The "View Project" links point to `#`.
- **The "Other" menu item has no page** and leads to a 404.
- **The navigation does not wrap on phone-sized screens.** The last menu item is cut off on a 390 px wide screen.
- **No dark mode.** Dark-mode colours are defined in `globals.css`, but the page background is set to white in `layout.tsx`.
- **Unused packages.** `framer-motion` and `react-icons` are installed but not used yet.
