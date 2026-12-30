import Image from "next/image";
import NetworkLab from "@/components/NetworkLab";
import SearchLab from "@/components/SearchLab";
import Story from "@/components/Story";
import Strata from "@/components/Strata";
import data from "@/data/quakes.json";
import { batlowCss } from "@/lib/batlow";
import { chapterT, type ChapterId } from "@/lib/chapters";
import { education, links, otherTools, projects, tools } from "@/lib/content";
import { summarise, type Quake } from "@/lib/stats";

const quakes = data as Quake[];
const summary = summarise(quakes);

const FIRST = 2018;
const LAST = 2027;

function Chapter({ id, children }: { id: ChapterId; children: React.ReactNode }) {
  const t = chapterT(id);
  return (
    <section
      id={id}
      className="chapter"
      data-t={t}
      style={{ "--ground": batlowCss(t) } as React.CSSProperties}
    >
      <div className="wrap">{children}</div>
    </section>
  );
}

function Numbers() {
  return (
    <section className="numbers dark" data-t={chapterT("statistics")} style={{ background: batlowCss(chapterT("statistics")) }}>
      <details className="wrap">
        <summary>Show the numbers behind the charts</summary>
        <div className="tables">
          <table>
            <caption>Earthquakes per year, by tsunami label</caption>
            <thead>
              <tr>
                <th scope="col">Year</th>
                <th scope="col">Label</th>
                <th scope="col">No label</th>
              </tr>
            </thead>
            <tbody>
              {summary.years.map((y) => (
                <tr key={y.year}>
                  <th scope="row">{y.year}</th>
                  <td>{y.labelled}</td>
                  <td>{y.unlabelled}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table>
            <caption>Share with a tsunami label, 2013 to 2022</caption>
            <thead>
              <tr>
                <th scope="col">Magnitude</th>
                <th scope="col">Earthquakes</th>
                <th scope="col">Share</th>
              </tr>
            </thead>
            <tbody>
              {summary.classes.map((c) => (
                <tr key={c.label}>
                  <th scope="row">{c.label}</th>
                  <td>{c.count}</td>
                  <td>{(c.share * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          The data is a sample of earthquakes of magnitude 6.5 and above, so these shares are not
          the probability of a tsunami. ρ is Spearman&apos;s rank correlation. Source:{" "}
          <a href="https://www.kaggle.com/datasets/ahmeduzaki/global-earthquake-tsunami-risk-assessment-dataset">
            Global Earthquake-Tsunami Risk Assessment Dataset
          </a>
          .
        </p>
      </details>
    </section>
  );
}

export default function Home() {
  const [lead, ...rest] = projects;
  const large = rest.filter((p) => p.image);
  const small = rest.filter((p) => !p.image);

  return (
    <>
      <Story quakes={quakes} summary={summary} />
      <Numbers />
      <Strata from={chapterT("statistics")} to={chapterT("programming")} />

      <Chapter id="programming">
        <div className="intro">
          <h2>Good code asks fewer questions.</h2>
          <div>
            <p>
              Finding an answer is one thing, finding it without looking everywhere is another. For
              a Pacman project I wrote the ghosts&apos; pathfinding from scratch: a binary heap,
              Dijkstra and A*. Below, both search the same maze at the same speed.
            </p>
          </div>
        </div>
        <SearchLab />
        <div className="intro code-note">
          <div>
            <h3>The difference is one term</h3>
            <p>
              A* adds a guess <i>h</i> of the distance that is left. On the game&apos;s real maze,
              over 300 random routes, that cut the search from 158.7 to 43.9 tiles on average.
            </p>
          </div>
          <pre>
            <code>
              <span className="dim"># Dijkstra</span>
              {"\npq.insert(neighbour, new_distance)\n\n"}
              <span className="dim"># A*</span>
              {"\nh = manhattan_distance(neighbour, goal)\npq.insert(neighbour, new_distance "}
              <mark>+ h</mark>
              {")"}
            </code>
          </pre>
        </div>
      </Chapter>

      <Strata from={chapterT("programming")} to={chapterT("learning")} bands={5} />

      <Chapter id="learning">
        <div className="intro">
          <h2>Some rules are easier to learn than to write.</h2>
          <div>
            <p>
              In my machine learning projects I implement the core algorithms by hand before I reach
              for a library. This is a small network in that spirit: two hidden layers and
              backpropagation, training in your browser right now. Add points and watch it change
              its mind.
            </p>
          </div>
        </div>
        <NetworkLab />
      </Chapter>

      <Strata from={chapterT("learning")} to={chapterT("work")} bands={5} />

      <Chapter id="work">
        <h2>What came out of it</h2>
        <article className="project lead-project">
          <ProjectImage project={lead} sizes="(min-width: 1200px) 1100px, 100vw" />
          <ProjectText project={lead} />
        </article>
        {large.map((p) => (
          <article key={p.title} className="project">
            <ProjectImage project={p} sizes="(min-width: 900px) 560px, 100vw" />
            <ProjectText project={p} />
          </article>
        ))}
        <div className="small-projects">
          {small.map((p) => (
            <article key={p.title}>
              <ProjectText project={p} />
            </article>
          ))}
        </div>

        <h3 className="tools-title">Tools, and where I used them</h3>
        <dl className="tools">
          {tools.map((tool) => (
            <div key={tool.name}>
              <dt>{tool.name}</dt>
              <dd>
                <span className="dots" aria-hidden="true">
                  {tool.used.map((u) => (
                    <i key={u} />
                  ))}
                </span>
                {tool.used.join(", ")}
              </dd>
            </div>
          ))}
          <div>
            <dt>{otherTools.join(", ")}</dt>
            <dd>In use, but without a public project so far</dd>
          </div>
        </dl>
      </Chapter>

      <Strata from={chapterT("work")} to={chapterT("about")} bands={5} />

      <Chapter id="about">
        <div className="about">
          <Image
            src="/profile.jpg"
            width={2000}
            height={1500}
            sizes="(min-width: 900px) 460px, 100vw"
            alt="Mischa Hartmann in profile, sitting on a meadow in front of wooded hills"
            className="portrait"
          />
          <div>
            <h2>The story is still being written.</h2>
            <p className="lead">
              I&apos;m looking for a part-time position as a data scientist alongside my studies.
            </p>
            <p>
              Data can be as misleading as it is powerful. I want to do work where that difference
              matters, and I like explaining what I find to people who were not there when I found
              it.
            </p>
            <p>
              Most of what I make is public. Have a look, and open an issue if you find a mistake.
            </p>
            <div className="actions">
              {links.map((l, i) => (
                <a key={l.href} className={i ? "text-link" : "button"} href={l.href}>
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <h3>Education</h3>
        <ol className="timeline">
          {education.map((e) => (
            <li
              key={e.place}
              style={
                {
                  "--from": (e.from - FIRST) / (LAST - FIRST),
                  "--span": ((e.to ?? LAST) - e.from) / (LAST - FIRST),
                } as React.CSSProperties
              }
            >
              <span className={`bar ${e.to ? "" : "open"}`} aria-hidden="true" />
              <div>
                <b>{e.place}</b>, {e.subject}
                <br />
                {e.period}. {e.text}
              </div>
            </li>
          ))}
        </ol>

        <p className="colophon">
          The colours are not decoration. They come from{" "}
          <a href="https://www.fabiocrameri.ch/batlow/">batlow</a>, a scale by the geoscientist
          Fabio Crameri whose steps look equally large to every kind of colour vision. The page
          moves along it from dark to light, and the bar at the top is both its legend and your
          position.
        </p>
      </Chapter>
    </>
  );
}

type Item = (typeof projects)[number];

function ProjectImage({ project, sizes }: { project: Item; sizes: string }) {
  return (
    <a href={project.href} className="figure" tabIndex={-1} aria-hidden="true">
      <Image {...project.image!} sizes={sizes} alt="" />
    </a>
  );
}

function ProjectText({ project }: { project: Item }) {
  return (
    <div className="project-text">
      <h3>
        <a href={project.href}>{project.title}</a>
      </h3>
      <p className="finding">{project.finding}</p>
      <p>{project.text}</p>
      <p className="used">{project.tools.join(", ")}</p>
    </div>
  );
}
