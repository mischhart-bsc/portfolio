// Rebuilds data/quakes.json from the CSV in the public project repository.
// Usage: node scripts/build-quakes.mjs [path/to/earthquake_data_tsunami.csv]
import { readFileSync, writeFileSync } from "node:fs";

const SOURCE =
  "https://raw.githubusercontent.com/mischhart-bsc/seismic-tsunami-risk-assessment/HEAD/data/earthquake_data_tsunami.csv";

const csv = process.argv[2]
  ? readFileSync(process.argv[2], "utf8")
  : await fetch(SOURCE).then((r) => {
      if (!r.ok) throw new Error(`Download failed: ${r.status}`);
      return r.text();
    });

const [head, ...lines] = csv.trim().split(/\r?\n/);
const names = head.split(",");
const rows = lines.map((line) => {
  const v = line.split(",").map(Number);
  const get = (k) => v[names.indexOf(k)];
  return [
    +get("longitude").toFixed(2),
    +get("latitude").toFixed(2),
    get("magnitude"),
    Math.round(get("depth")),
    get("Year"),
    get("Month"),
    get("tsunami"),
  ];
});
// Oldest first, so the index of a dot is also its place in time.
rows.sort((a, b) => a[4] - b[4] || a[5] - b[5]);
writeFileSync(
  new URL("../data/quakes.json", import.meta.url),
  `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`,
);
console.log(`${rows.length} earthquakes written`);
