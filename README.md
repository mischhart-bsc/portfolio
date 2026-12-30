# Portfolio: a story in 782 earthquakes

My personal portfolio, built with Next.js. Instead of a list of skills, it tells one real data investigation from the first question to an answer that holds up. The same 782 dots run through the whole story: they form a map, a histogram, a bell curve and, in the end, evidence against their own dataset.

**[Live demo](https://mischahartmann.vercel.app)** · **[CV (PDF)](public/mischa-hartmann-cv.pdf)** · A version with a database, built with Django, is in [`django-portfolio`](https://github.com/mischhart-bsc/django-portfolio).

<p align="center">
  <img src="screenshots/01_start.png" width="90%" alt="Start page: earthquakes strike in chronological order and trace the edges of the tectonic plates">
</p>

## Chapters

| Chapter | What happens | What you can do |
|---|---|---|
| **Start** | 782 earthquakes strike in the order they happened. No coastline is drawn. | Hover a dot, play it again |
| **Argument** | The same dots without any order. | |
| **Mathematics** | A histogram of magnitudes, then the central limit theorem. | Choose the sample size, draw again |
| **Statistics** | The strongest correlation turns out to be a data artefact. | Hover, open the numbers as tables |
| **Programming** | Dijkstra and A* search the same maze. | Move the goal, draw walls, use the arrow keys |
| **Learning** | A neural network trains in the browser. | Choose a pattern, add points |
| **Work** | Projects, and where each tool was used. | |
| **About** | Portrait, education, CV, links. | |

The former pages `/about`, `/experience` and `/projects` redirect to their chapter.

| | |
|---|---|
| <img src="screenshots/02_mathematics.png" alt="Averages of 30 earthquakes form a bell curve"> | <img src="screenshots/03_statistics.png" alt="Earthquakes per year: no tsunami label exists before 2013"> |
| <img src="screenshots/04_programming.png" alt="Two mazes side by side, A* searches far fewer tiles than Dijkstra"> | <img src="screenshots/05_learning.png" alt="Decision regions and loss curve of a small neural network"> |

## Colour

All colours come from [batlow](https://www.fabiocrameri.ch/batlow/) by Fabio Crameri, a perceptually uniform scale made for Earth science that stays readable with colour-vision deficiency. Every chapter owns one position on the scale, so the page moves from dark to light as the answer gets clearer. The bar in the header is the legend, the navigation and the progress indicator in one. Text is always the light or the dark ink with a contrast of at least 5:1 on its chapter colour, and charts also use shape (filled or hollow, circle or square), never colour alone.

## How it is built

- **Next.js App Router, TypeScript, Canvas 2D.** No chart or animation library. Every page is prerendered to static HTML.
- **`lib/`** holds the logic without any UI: statistics, chart layouts, the heap with both searches, and the network with backpropagation.
- **`components/`** holds the interactive parts: `Story` (scroll logic), `QuakeStage` (dots), `SearchLab`, `NetworkLab`, `Header` and `Strata`.
- **`lib/content.ts`** holds projects, tools and education. To add a project, add one object there.
- **The numbers in the story are computed from the data** at build time. The model scores (AUC) and benchmark results are quoted from the linked projects.
- **Reduced motion** is respected: dots jump to their place and nothing plays by itself.

The earthquake data comes from my [seismic project](https://github.com/mischhart-bsc/seismic-tsunami-risk-assessment) (source: [Global Earthquake-Tsunami Risk Assessment Dataset](https://www.kaggle.com/datasets/ahmeduzaki/global-earthquake-tsunami-risk-assessment-dataset)). `node scripts/build-quakes.mjs` rebuilds `data/quakes.json`.

## Run it yourself

You need Node.js 22.18 or newer for the tests, 20.9 for the site itself.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Checks:

```bash
npm test        # statistics, heap, search and gradient checks
npm run lint
npm run build
```
