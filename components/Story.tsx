"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import QuakeStage from "./QuakeStage";
import { batlowCss } from "@/lib/batlow";
import { chapterT, type ChapterId } from "@/lib/chapters";
import { CV } from "@/lib/content";
import type { Scene } from "@/lib/stage";
import type { Quake, summarise } from "@/lib/stats";

const REPO = "https://github.com/mischhart-bsc/seismic-tsunami-risk-assessment";
const SAMPLE_SIZES = [1, 2, 5, 30];

const FORMULA = `<math display="block"><mover accent="true"><mi>X</mi><mo>¯</mo></mover><mspace width="0.3em"/><mo>≈</mo><mspace width="0.3em"/><mi mathvariant="normal">N</mi><mo>(</mo><mi>μ</mi><mo>,</mo><mspace width="0.2em"/><mfrac><msup><mi>σ</mi><mn>2</mn></msup><mi>n</mi></mfrac><mo>)</mo></math>`;

type Step = { scene: Scene; chapter: ChapterId; anchor?: boolean; body: ReactNode };

type Props = { quakes: Quake[]; summary: ReturnType<typeof summarise> };

const percent = (x: number) => `${Math.round(x * 100)}%`;
const signed = (x: number) => `${x < 0 ? "−" : "+"}${Math.abs(x).toFixed(2)}`;

export default function Story({ quakes, summary }: Props) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [options, setOptions] = useState({ n: 1, draw: 0 });
  const [replay, setReplay] = useState(0);
  const year = useRef<HTMLSpanElement>(null);

  const onYear = useCallback((text: string) => {
    if (year.current) year.current.textContent = text;
  }, []);

  const steps: Step[] = [
    {
      scene: "map",
      chapter: "start",
      anchor: true,
      body: (
        <div className="hero">
          <h1>Mischa Hartmann</h1>
          <p className="lead">
            I study data science and AI in Switzerland. This is how I work, told with one real
            dataset, from the first question to an answer I can defend.
          </p>
          <div className="actions">
            <a className="button" href="#argument">
              Start the story
            </a>
            <a className="text-link" href="#work">
              Skip to the projects
            </a>
            <a className="text-link" href={CV}>
              CV (PDF)
            </a>
          </div>
          <p className="caption">
            <span ref={year} className="year">
              2001 to 2022
            </span>
            Every dot is an earthquake of magnitude 6.5 or more. No coastline is drawn. The dots
            trace the edges of the tectonic plates on their own.{" "}
            <button type="button" className="inline-button" onClick={() => setReplay((r) => r + 1)}>
              Play again
            </button>
          </p>
        </div>
      ),
    },
    {
      scene: "noise",
      chapter: "argument",
      anchor: true,
      body: (
        <>
          <h2>It started with a family argument.</h2>
          <p>
            Everyone had an opinion and nobody had numbers. That frustrated me, and then it made me
            curious: what would it take to settle a question like this with evidence?
          </p>
          <p>
            These are the same {summary.total} earthquakes, in no order at all. The information is
            all there. You just cannot see it yet.
          </p>
        </>
      ),
    },
    {
      scene: "count",
      chapter: "mathematics",
      anchor: true,
      body: (
        <>
          <h2>Mathematics gives the pattern a name.</h2>
          <p>
            I studied mathematics at ETH Zürich from 2023 to 2025. Stack the earthquakes by
            magnitude and a shape appears: the columns shrink quickly, and giants are very rare.
          </p>
          <p>
            Seismologists call it the Gutenberg–Richter law. To a mathematician it is an exponential
            distribution, and that comes with a toolbox.
          </p>
        </>
      ),
    },
    {
      scene: "averages",
      chapter: "mathematics",
      body: (
        <>
          <h2>Averages behave, even when the data does not.</h2>
          <p>
            Now each dot is the average of <i>n</i> earthquakes drawn at random. Raise <i>n</i> and
            the lopsided pile becomes a bell.
          </p>
          <div className="controls">
            <fieldset className="segments">
              <legend>Earthquakes per average, n</legend>
              {SAMPLE_SIZES.map((n) => (
                <label key={n}>
                  <input
                    type="radio"
                    name="n"
                    checked={options.n === n}
                    onChange={() => setOptions((o) => ({ ...o, n }))}
                  />
                  <span>{n}</span>
                </label>
              ))}
            </fieldset>
            <button
              type="button"
              className="button small"
              disabled={options.n === 1}
              onClick={() => setOptions((o) => ({ ...o, draw: o.draw + 1 }))}
            >
              Draw again
            </button>
          </div>
          <p className="optional">
            Nobody fitted the line to the dots. The central limit theorem predicts it:
          </p>
          <div
            className="formula optional"
            role="img"
            aria-label="The sample mean is approximately normal with mean mu and variance sigma squared over n"
            dangerouslySetInnerHTML={{ __html: FORMULA }}
          />
        </>
      ),
    },
    {
      scene: "years",
      chapter: "statistics",
      anchor: true,
      body: (
        <>
          <h2>Then the data makes a claim.</h2>
          <p>
            At FHNW I asked which measurements hint at a tsunami. Filled dots carry a tsunami label
            in the dataset, rings do not.
          </p>
          <p>
            Magnitude showed almost nothing, ρ = {signed(summary.rhoMagnitudeAll)}. The strongest
            correlation of all was the year, ρ = {signed(summary.rhoYearAll)}. Are tsunamis a
            modern invention?
          </p>
        </>
      ),
    },
    {
      scene: "break",
      chapter: "statistics",
      body: (
        <>
          <h2>The claim falls apart.</h2>
          <p>
            Before 2013, not one of {summary.before} earthquakes has a tsunami label. That includes
            Sumatra 2004 and Tōhoku 2011, which caused the two deadliest tsunamis of this
            century.
          </p>
          <p>
            The sea did not change in 2013. The way the dataset was put together most likely did.
          </p>
        </>
      ),
    },
    {
      scene: "share",
      chapter: "statistics",
      body: (
        <>
          <h2>What survives is smaller, and real.</h2>
          <p>
            Keep only the {summary.clean} earthquakes from 2013 on. The effect of the year vanishes,
            ρ = {signed(summary.rhoYearClean)}, and magnitude finally counts.
          </p>
          <p>
            Below 6.75, {percent(summary.classes[0].share)} carry the label. From 7.0 upwards it is{" "}
            {percent(summary.shareFrom7)}.
          </p>
        </>
      ),
    },
    {
      scene: "answer",
      chapter: "statistics",
      body: (
        <>
          <h2>An honest model scores lower.</h2>
          <p>
            Given the year, a classifier reached an AUC of 0.96. Given only seismic measurements
            from the clean years, it reached 0.67, and 0.83 once physics and geography were added. The
            rest was leakage: the model had learned the calendar, not the earthquakes.
          </p>
          <p>
            <a className="text-link" href={REPO}>
              See the full analysis on GitHub
            </a>
          </p>
        </>
      ),
    },
  ];

  useEffect(() => {
    const story = root.current!;
    const items = [...story.querySelectorAll<HTMLElement>("[data-step]")];
    let frame = 0;

    function update() {
      frame = 0;
      const vh = innerHeight;
      let index = 0;
      let t = Number(items[0].dataset.step);
      items.forEach((item, i) => {
        const rect = item.getBoundingClientRect();
        const pin = item.firstElementChild as HTMLElement;
        const top = pin.getBoundingClientRect().top;
        const away = Math.max(0, Math.abs(top) / vh - 0.02) / 0.15;
        // The last text has no successor, so it scrolls out with its chart.
        const last = i === items.length - 1 && top < 0;
        const opacity = last ? 1 : Math.max(0, 1 - away);
        pin.style.opacity = String(opacity);
        pin.classList.toggle("off", opacity < 0.3);

        const next = items[i + 1];
        if (!next) return;
        // From the moment this step lets go until the next one is pinned.
        const start = rect.bottom - vh;
        const end = next.getBoundingClientRect().top;
        if (start >= 0) return;
        const f = Math.min(1, start / (start - end || -1));
        const [a, b] = [Number(item.dataset.step), Number(next.dataset.step)];
        t = a + (b - a) * f;
        if (f >= 0.5) index = i + 1;
      });
      story.style.setProperty("--ground", batlowCss(t));
      story.dataset.t = String(t);
      setActive(index);
      dispatchEvent(new Event("groundchange"));
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
    };
  }, []);

  return (
    <section ref={root} className="story dark" data-t="0">
      <div className="stage">
        <QuakeStage
          quakes={quakes}
          scene={steps[active].scene}
          options={options}
          replay={replay}
          onYear={onYear}
        />
      </div>
      <div className="steps">
        {steps.map((step) => (
          <div
            key={step.scene}
            id={step.anchor ? step.chapter : undefined}
            className="step"
            data-step={chapterT(step.chapter)}
          >
            <div className="pin">
              <div className="step-body">{step.body}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
