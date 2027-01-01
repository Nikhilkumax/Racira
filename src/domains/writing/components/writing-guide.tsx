import React from "react";
import { editingGuides } from "../guides/editing";
import { documentGuides } from "../guides/documents";
import { publishingGuides } from "../guides/publishing";

const guides: Record<string, string> = { ...editingGuides, ...documentGuides, ...publishingGuides };

export function WritingGuide({ page }: { page: string }) {
  const [title, ...sections] = guides[page].trim().split(/^## /m);
  return (
    <article className="seo-prose mt-12" data-writing-guide={page}>
      <h2>{title.trim()}</h2>
      {sections.map((section) => {
        const [heading, ...paragraphs] = section.trim().split(/\n\n+/);
        return (
          <React.Fragment key={heading}>
            <h3>{heading}</h3>
            {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </React.Fragment>
        );
      })}
    </article>
  );
}
