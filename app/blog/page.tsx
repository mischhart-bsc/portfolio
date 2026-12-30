import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Writing" };

export default function BlogPage() {
  return (
    <div className="page wrap">
      <h1>Writing</h1>
      <p className="lead">Thoughts and ideas around data science and technology.</p>
      <ul className="posts">
        <li>
          <Link href="/blog/motivation-letter">Motivation letter</Link>
          <p>Application for Humanitarian Data Science Intern at OCHA</p>
        </li>
      </ul>
    </div>
  );
}
