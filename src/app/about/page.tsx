import "./page.styles.css";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArticleIntro } from "@/components/article-intro";
import { ArticleRenderer } from "@/components/article-renderer";
import { JsonLd } from "@/components/json-ld";
import { SiteHeading } from "@/components/site-heading";
import { ABOUT_SLUG } from "@/data/page-slugs";
import { ABOUT_TITLE } from "@/data/site";
import { isAdmin } from "@/lib/auth/server";
import { codeFont } from "@/lib/code-font";
import { postMetadata } from "@/lib/post-metadata";
import { resolvePost } from "@/lib/posts";
import { SITE_URL } from "@/lib/site-url";
import { postJsonLd } from "@/utils/structured-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await resolvePost(ABOUT_SLUG, "PAGE", { allowDraft: false });
  return postMetadata(page, "/about", "About", { searchTitle: ABOUT_TITLE });
}

export default async function AboutPage() {
  const page = await resolvePost(ABOUT_SLUG, "PAGE", {
    allowDraft: await isAdmin(),
  });

  if (!page) notFound();

  return (
    <>
      <SiteHeading />
      <main className={codeFont.variable}>
        <JsonLd data={postJsonLd(page, SITE_URL)} />
        <article>
          <ArticleIntro title={page.title} />
          <ArticleRenderer content={page.content} />
        </article>
      </main>
    </>
  );
}
