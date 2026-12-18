import type { ReactNode } from "react";
import type { CaseStudyDiagram } from "@/lib/content/types";
import { Arrow, Box, Label } from "./drawing";

/*
 * Redrawn diagrams for the case study. Every relationship here comes from the
 * CV; nothing is copied from Hootsuite's tools or code. Each fits a 440-wide
 * box so its labels stay legible on a phone.
 */

type Diagram = {
  title: string;
  description: string;
  height: number;
  drawing: ReactNode;
};

export const DIAGRAMS: Record<CaseStudyDiagram, Diagram> = {
  system: {
    title: "The marketing site as one system",
    description:
      "Four parts feed one marketing site: the design system, the Contentful content model, custom Contentful apps for editors, and localization on Smartling. The site serves two brand domains in 7 locales.",
    height: 240,
    drawing: (
      <>
        {[24, 88, 152, 216].map((y) => (
          <Arrow key={y} x1={140} y1={y} x2={176} y2={y} />
        ))}
        <Arrow x1={272} y1={80} x2={308} y2={80} />
        <Arrow x1={272} y1={160} x2={308} y2={160} />
        <Box x={0} y={0} w={140} h={48} label="Design system" />
        <Box x={0} y={64} w={140} h={48} label="Content model" />
        <Box x={0} y={128} w={140} h={48} label="Contentful apps" />
        <Box x={0} y={192} w={140} h={48} label="Smartling" />
        <Box x={176} y={0} w={96} h={240} label={["Marketing", "site"]} variant="ink" />
        <Box x={308} y={56} w={132} h={48} label="2 brand domains" />
        <Box x={308} y={136} w={132} h={48} label="7 locales" />
      </>
    ),
  },
  designSystem: {
    title: "One codebase, two brands",
    description:
      "Design tokens and 275+ React components are themed through providers, so two brand domains run from one codebase.",
    height: 224,
    drawing: (
      <>
        <Arrow x1={140} y1={56} x2={176} y2={56} />
        <Arrow x1={140} y1={168} x2={176} y2={168} />
        <Arrow x1={280} y1={56} x2={312} y2={56} />
        <Arrow x1={280} y1={168} x2={312} y2={168} />
        <Box x={0} y={32} w={140} h={48} label="Design tokens" />
        <Box x={0} y={136} w={140} h={64} label={["275+ React", "components"]} variant="ink" />
        <Box x={176} y={24} w={104} h={176} label={["Theme", "providers"]} />
        <Box x={312} y={32} w={128} h={48} label="Brand domain 1" />
        <Box x={312} y={144} w={128} h={48} label="Brand domain 2" />
      </>
    ),
  },
  contentModel: {
    title: "Model changes ship as migrations",
    description:
      "Migration scripts change the content model through the Contentful API. The model has 135 content types, and the website reads its content from it.",
    height: 208,
    drawing: (
      <>
        <Arrow x1={108} y1={60} x2={140} y2={60} />
        <Arrow x1={248} y1={60} x2={280} y2={60} />
        <Arrow x1={360} y1={92} x2={360} y2={152} />
        <Box x={0} y={28} w={108} h={64} label={["Migration", "scripts"]} variant="dashed" />
        <Box x={140} y={28} w={108} h={64} label={["Contentful", "API"]} />
        <Box x={280} y={28} w={160} h={64} label={["Content model", "135 content types"]} variant="ink" />
        <Box x={280} y={152} w={160} h={48} label="Website" />
      </>
    ),
  },
  contentfulApps: {
    title: "Custom apps keep entries clean",
    description:
      "Custom Contentful apps help marketers avoid validation and server errors, and keep draft and published entries clean. Entry-cleanup ticket requests fell by 95%.",
    height: 228,
    drawing: (
      <>
        <Arrow x1={88} y1={114} x2={116} y2={114} />
        <Arrow x1={344} y1={114} x2={376} y2={114} />
        <Box x={0} y={90} w={88} h={48} label="Marketer" />
        <Box x={116} y={0} w={228} h={228} variant="dashed" />
        <Label x={230} y={28} text="Custom Contentful app" />
        <Box x={132} y={52} w={196} h={44} label="Validation errors" small />
        <Box x={132} y={108} w={196} h={44} label="Server errors" small />
        <Box x={132} y={164} w={196} h={44} label="Draft and published entries" small />
        <Box x={376} y={90} w={64} h={48} label={["Clean", "entry"]} variant="ink" />
      </>
    ),
  },
  localization: {
    title: "Seven locales from one content source",
    description:
      "Content from Contentful, the one content source, goes through the localization system built on Smartling. The site ships in 7 locales.",
    height: 132,
    drawing: (
      <>
        <Arrow x1={112} y1={92} x2={148} y2={92} />
        <Arrow x1={260} y1={92} x2={320} y2={92} />
        <Box x={0} y={68} w={112} h={48} label="Contentful" />
        <Box x={148} y={68} w={112} h={48} label="Smartling" />
        {/* Seven stacked pages, one per locale; the front one is labelled. */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Box key={i} x={344 - i * 4} y={12 + i * 8} w={96} h={64} />
        ))}
        <Box x={320} y={60} w={96} h={64} label="7 locales" variant="ink" />
      </>
    ),
  },
};
