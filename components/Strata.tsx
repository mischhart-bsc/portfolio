import { batlowCss } from "@/lib/batlow";

/** Steps through the colour scale between two chapters, one band per colour. */
export default function Strata({ from, to, bands = 9 }: { from: number; to: number; bands?: number }) {
  return (
    <div className="strata" aria-hidden="true">
      {Array.from({ length: bands }, (_, i) => {
        const t = from + ((to - from) * (i + 1)) / (bands + 1);
        return <div key={i} data-t={t} style={{ background: batlowCss(t) }} />;
      })}
    </div>
  );
}
