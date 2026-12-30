/** Each chapter owns one position on the colour scale. */
export const chapters = [
  { id: "start", label: "Start", t: 0 },
  { id: "argument", label: "Argument", t: 0.11 },
  { id: "mathematics", label: "Mathematics", t: 0.22 },
  { id: "statistics", label: "Statistics", t: 0.32 },
  { id: "programming", label: "Programming", t: 0.64 },
  { id: "learning", label: "Learning", t: 0.76 },
  { id: "work", label: "Work", t: 0.88 },
  { id: "about", label: "About", t: 1 },
] as const;

export type ChapterId = (typeof chapters)[number]["id"];

export const chapterT = (id: ChapterId) => chapters.find((c) => c.id === id)!.t;
