import type { Metadata } from "next";
import Link from "next/link";
import data from "@/data/quakes.json";
import { equalEarth } from "@/lib/stage";

export const metadata: Metadata = { title: "Page not found" };

// An empty stretch of the South Pacific, far from every earthquake in the data.
const HERE = { lon: -124, lat: -22 };
const CENTRE = 160;

const project = (lon: number, lat: number) => {
  const [x, y] = equalEarth(lon, lat, CENTRE);
  return [+(x * 100).toFixed(1), +(-y * 100).toFixed(1)] as const;
};

const rad = Math.PI / 180;
const distance = ([lon, lat]: number[]) =>
  6371 *
  Math.acos(
    Math.sin(lat * rad) * Math.sin(HERE.lat * rad) +
      Math.cos(lat * rad) * Math.cos(HERE.lat * rad) * Math.cos((lon - HERE.lon) * rad),
  );
const nearest = Math.round(Math.min(...data.map(distance)) / 100) * 100;

export default function NotFound() {
  const [x, y] = project(HERE.lon, HERE.lat);
  return (
    <div className="page wrap not-found">
      <h1>Nothing was recorded here.</h1>
      <p className="lead">
        This page does not exist. You are at the ring on the map, about{" "}
        {nearest.toLocaleString("en")} km from the nearest earthquake in the data.
      </p>
      <div className="actions">
        <Link className="button" href="/">
          Go to the story
        </Link>
        <Link className="text-link" href="/#work">
          See the projects
        </Link>
      </div>
      <svg viewBox="-272 -118 544 236" aria-hidden="true">
        {data.map(([lon, lat, magnitude], i) => {
          const [cx, cy] = project(lon, lat);
          return <circle key={i} cx={cx} cy={cy} r={+(0.8 + (magnitude - 6.5) * 1.1).toFixed(1)} />;
        })}
        <circle className="here" cx={x} cy={y} r="7" />
      </svg>
    </div>
  );
}
