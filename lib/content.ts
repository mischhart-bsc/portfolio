const GITHUB = "https://github.com/mischhart-bsc";

/** Built from cv/cv.html. */
export const CV = "/mischa-hartmann-cv.pdf";

export type Project = {
  title: string;
  /** The one thing worth remembering about the project. */
  finding: string;
  text: string;
  tools: string[];
  href: string;
  image?: { src: string; width: number; height: number; alt: string };
};

/** To add a project, add an object here. Projects with an image are shown large. */
export const projects: Project[] = [
  {
    title: "Seismic and tsunami risk",
    finding: "The strongest correlation was a data artefact.",
    text: "The project behind the story above: maps, statistics and a leakage check for 782 large earthquakes and their tsunami labels. Every palette was tested for colour-vision deficiency.",
    tools: ["Python", "Jupyter"],
    href: `${GITHUB}/seismic-tsunami-risk-assessment`,
    image: {
      src: "/work/seismic.webp",
      width: 1600,
      height: 971,
      alt: "World map centred on the Pacific with plate boundaries and earthquakes, triangles mark tsunami events",
    },
  },
  {
    title: "Six years of a pandemic on one map",
    finding: "Half a million daily WHO records you can play like a film.",
    text: "An interactive dashboard with a world map, a time slider and a country timeline, from January 2020 to February 2026. Four palettes adapt it to different kinds of colour vision.",
    tools: ["Python", "Dash", "Plotly", "GeoPandas"],
    href: `${GITHUB}/covid-19-spread-world-map`,
    image: {
      src: "/work/covid.webp",
      width: 800,
      height: 760,
      alt: "Dark dashboard with shaped selectors above a world map of cumulative COVID-19 cases",
    },
  },
  {
    title: "Pacman ghosts that plan ahead",
    finding: "A* searches 3.6 times fewer tiles than Dijkstra.",
    text: "I replaced the ghosts' navigation in an open-source Pacman with shortest-path search. The heap and both algorithms are written from scratch, with 33 unit tests and benchmarks.",
    tools: ["Python"],
    href: `${GITHUB}/pacman-search-optimization`,
    image: {
      src: "/work/pacman.webp",
      width: 1430,
      height: 806,
      alt: "Two Pacman mazes side by side: Dijkstra searched 302 tiles, A* searched 68, both paths are 32 long",
    },
  },
  {
    title: "Machine learning from scratch",
    finding: "790,000 solar spectra, reduced to two axes.",
    text: "Ridge regression, kNN, a neural network, PCA and K‑Means, each implemented by hand and then compared with standard libraries. The data: motorcycle prices, wines and NASA's IRIS mission.",
    tools: ["Python", "NumPy", "scikit-learn"],
    href: `${GITHUB}/machine-learning`,
    image: {
      src: "/work/spectra.webp",
      width: 763,
      height: 590,
      alt: "Density plot of solar spectra on the first two principal components",
    },
  },
  {
    title: "Who wants a credit card?",
    finding: "The top 10% of the list holds 3.5 times as many buyers as chance.",
    text: "An affinity model on a Czech bank's records with over a million transactions. CatBoost reached a test AUC of 0.89, and features only use what was known before the purchase.",
    tools: ["Python", "CatBoost", "SHAP"],
    href: `${GITHUB}/banking-machine-learning`,
  },
  {
    title: "Electricity prices and chip stocks",
    finding: "Two rising lines are not yet a relationship.",
    text: "Intel, Nvidia and US industrial electricity prices from 2001 to 2025, indexed to a common start and animated. The report is in German.",
    tools: ["R", "Quarto", "gganimate"],
    href: `${GITHUB}/electricityprices-bigtech-correlation`,
  },
  {
    title: "An agent for exploratory analysis",
    finding: "A local language model that writes and runs its own analysis.",
    text: "A team project on automating exploratory data analysis. Generated code runs in a sandbox, and every experiment is repeated over fixed seeds.",
    tools: ["Python", "Docker", "Ollama"],
    href: `${GITHUB}/agentic_ai`,
  },
];

/** Tools and the public work that shows them in use. */
export const tools: { name: string; used: string[] }[] = [
  {
    name: "Python",
    used: ["Tsunami risk", "COVID-19 map", "Pacman", "Machine learning", "Credit cards", "Analysis agent"],
  },
  { name: "scikit-learn", used: ["Machine learning", "Credit cards"] },
  { name: "Dash and Plotly", used: ["COVID-19 map"] },
  { name: "R and Quarto", used: ["Electricity prices"] },
  { name: "TypeScript and React", used: ["This website"] },
  { name: "Django", used: ["Second portfolio"] },
  { name: "Docker", used: ["Analysis agent"] },
];

export const otherTools = ["SQL", "C++", "MongoDB", "Neo4j"];

export const education = [
  {
    place: "FHNW",
    subject: "BSc Data Science and AI",
    period: "2025 to now",
    from: 2025,
    to: null,
    text: "Machine learning, databases and statistical modelling.",
  },
  {
    place: "ETH Zürich",
    subject: "Mathematics",
    period: "2023 to 2025",
    from: 2023,
    to: 2025,
    text: "Analysis, algebra and algorithmic thinking.",
  },
  {
    place: "Kantonsschule Solothurn",
    subject: "Matura",
    period: "2018 to 2022",
    from: 2018,
    to: 2022,
    text: "Graduated with a focus on mathematics and physics.",
  },
];

/** The first entry is shown as the main button. */
export const links = [
  { label: "mischa.hartmann@ikmail.com", href: "mailto:mischa.hartmann@ikmail.com" },
  { label: "CV (PDF)", href: CV },
  { label: "GitHub", href: GITHUB },
  { label: "data.world", href: "https://data.world/mischhart-bsc/" },
];
