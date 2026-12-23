import type { ReactNode } from "react";
import type { CaseStudyDiagram } from "@/lib/content/types";
import type { MessageId } from "@/lib/i18n";
import { Arrow, Box, Label } from "./drawing";

/*
 * Redrawn diagrams for the case study. Every relationship here comes from the
 * CV; nothing is copied from Hootsuite's tools or code. Each fits a 440-wide
 * box so its labels stay legible on a phone. Titles, descriptions and labels
 * are in the message files; product names stay as they are.
 */

type LabelId = MessageId extends infer Id
  ? Id extends `diagram.label.${infer Name}`
    ? Name
    : never
  : never;

type Diagram = {
  height: number;
  drawing: (label: (id: LabelId) => string) => ReactNode;
};

export const DIAGRAMS: Record<CaseStudyDiagram, Diagram> = {
  system: {
    height: 240,
    drawing: (label) => (
      <>
        {[24, 88, 152, 216].map((y) => (
          <Arrow key={y} x1={140} y1={y} x2={176} y2={y} />
        ))}
        <Arrow x1={272} y1={80} x2={308} y2={80} />
        <Arrow x1={272} y1={160} x2={308} y2={160} />
        <Box x={0} y={0} w={140} h={48} label={label("designSystem")} />
        <Box x={0} y={64} w={140} h={48} label={label("contentModel")} />
        <Box x={0} y={128} w={140} h={48} label={label("contentfulApps")} />
        <Box x={0} y={192} w={140} h={48} label="Smartling" />
        <Box x={176} y={0} w={96} h={240} label={label("marketingSite")} variant="ink" />
        <Box x={308} y={56} w={132} h={48} label={label("brandDomains")} />
        <Box x={308} y={136} w={132} h={48} label={label("locales")} />
      </>
    ),
  },
  designSystem: {
    height: 224,
    drawing: (label) => (
      <>
        <Arrow x1={140} y1={56} x2={176} y2={56} />
        <Arrow x1={140} y1={168} x2={176} y2={168} />
        <Arrow x1={280} y1={56} x2={312} y2={56} />
        <Arrow x1={280} y1={168} x2={312} y2={168} />
        <Box x={0} y={32} w={140} h={48} label={label("designTokens")} />
        <Box x={0} y={136} w={140} h={64} label={label("components")} variant="ink" />
        <Box x={176} y={24} w={104} h={176} label={label("themeProviders")} />
        <Box x={312} y={32} w={128} h={48} label={label("brandDomain1")} />
        <Box x={312} y={144} w={128} h={48} label={label("brandDomain2")} />
      </>
    ),
  },
  contentModel: {
    height: 208,
    drawing: (label) => (
      <>
        <Arrow x1={108} y1={60} x2={140} y2={60} />
        <Arrow x1={248} y1={60} x2={280} y2={60} />
        <Arrow x1={360} y1={92} x2={360} y2={152} />
        <Box x={0} y={28} w={108} h={64} label={label("migrationScripts")} variant="dashed" />
        <Box x={140} y={28} w={108} h={64} label={label("contentfulApi")} />
        <Box x={280} y={28} w={160} h={64} label={label("contentTypes")} variant="ink" />
        <Box x={280} y={152} w={160} h={48} label={label("website")} />
      </>
    ),
  },
  contentfulApps: {
    height: 228,
    drawing: (label) => (
      <>
        <Arrow x1={88} y1={114} x2={116} y2={114} />
        <Arrow x1={344} y1={114} x2={376} y2={114} />
        <Box x={0} y={90} w={88} h={48} label={label("marketer")} />
        <Box x={116} y={0} w={228} h={228} variant="dashed" />
        <Label x={230} y={28} text={label("customContentfulApp")} />
        <Box x={132} y={52} w={196} h={44} label={label("validationErrors")} small />
        <Box x={132} y={108} w={196} h={44} label={label("serverErrors")} small />
        <Box x={132} y={164} w={196} h={44} label={label("draftAndPublishedEntries")} small />
        <Box x={376} y={90} w={64} h={48} label={label("cleanEntry")} variant="ink" />
      </>
    ),
  },
  localization: {
    height: 132,
    drawing: (label) => (
      <>
        <Arrow x1={112} y1={92} x2={148} y2={92} />
        <Arrow x1={260} y1={92} x2={320} y2={92} />
        <Box x={0} y={68} w={112} h={48} label="Contentful" />
        <Box x={148} y={68} w={112} h={48} label="Smartling" />
        {/* Seven stacked pages, one per locale; the front one is labelled. */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Box key={i} x={344 - i * 4} y={12 + i * 8} w={96} h={64} />
        ))}
        <Box x={320} y={60} w={96} h={64} label={label("locales")} variant="ink" />
      </>
    ),
  },
};
