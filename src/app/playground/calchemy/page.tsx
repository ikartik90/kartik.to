import "./page.styles.css";
import type { Metadata } from "next";
import { SITE_PAGES } from "@/data/site-paths";
import { codeFont } from "@/lib/code-font";
import { CalchemyPlayground } from "./calchemy-playground";

export const metadata: Metadata = {
  title: SITE_PAGES.calchemy.title,
  description: "Fire natural language date queries at a year of calendar.",
};

export default function CalchemyPlaygroundPage() {
  return (
    <div className={codeFont.variable} style={{ display: "contents" }}>
      <CalchemyPlayground />
    </div>
  );
}
