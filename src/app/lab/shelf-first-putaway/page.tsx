import "./page.styles.css";
import type { Metadata } from "next";
import { cx } from "../../../../styled-system/css";
import { Prototype } from "./prototype";
import { inter, roboto } from "./theme";
import { LAB_PAGES } from "@/data/lab-pages";

export const metadata: Metadata = {
  title: LAB_PAGES.shelfFirstPutaway.title,
  description:
    "Try shelf-first putaway in gStore: scan a shelf label, then each item you place on it. Scenarios cover torn labels, wrong shelves and overages.",
  robots: { index: false, follow: false },
};

export default function ShelfFirstPutawayPage() {
  return (
    <div className={cx(inter.variable, roboto.variable)}>
      <Prototype />
    </div>
  );
}
