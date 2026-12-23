"use client";

// Studio config, mounted at /studio by app/(studio)/studio/[[...tool]]/page.tsx.
import { codeInput } from "@sanity/code-input";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./sanity/env";
import { resolve } from "./sanity/presentation";
import { schemaTypes } from "./sanity/schemaTypes";
import { SINGLETON_TYPES, structure } from "./sanity/structure";

export default defineConfig({
  name: "sciolla-dev",
  title: "sciolla.dev",
  basePath: "/studio",
  projectId,
  dataset,
  plugins: [
    structureTool({ structure }),
    // The code block in case study bodies.
    codeInput(),
    // Previews the site in Draft Mode, same origin. See docs/visual-editing.md.
    presentationTool({
      resolve,
      previewUrl: {
        previewMode: {
          enable: "/api/draft-mode/enable",
          disable: "/api/draft-mode/disable",
        },
      },
    }),
  ],
  schema: {
    types: schemaTypes,
    // Nobody creates a second site settings document.
    templates: (templates) =>
      templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      SINGLETON_TYPES.has(schemaType)
        ? actions.filter(({ action }) => action !== "duplicate" && action !== "delete")
        : actions,
  },
});
