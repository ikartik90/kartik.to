"use client";

import { SiteHeading } from "./site-heading";
import { Typography } from "./ui/typography";

// Client component: SiteHeading's Object.assign'd sub-parts don't survive the RSC boundary.

interface ArticleIntroProps {
  title?: string | null;
}

export function ArticleIntro({ title }: ArticleIntroProps) {
  return (
    <div data-article-intro>
      <div data-site-menu>
        <SiteHeading />
      </div>
      {title && (
        <Typography tag="h1" type="title">
          {title}
        </Typography>
      )}
    </div>
  );
}
