// Config for the Sanity CLI (dataset import, migrations). Studio itself is
// configured in sanity.config.ts.
import { defineCliConfig } from "sanity/cli";
import { dataset, projectId } from "./sanity/env";

export default defineCliConfig({
  api: { projectId, dataset },
});
