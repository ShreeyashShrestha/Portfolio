import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { blogStructure } from "./structure";
import { schemaTypes } from "./schemaTypes";

export default defineConfig({
  name: "portfolio",
  title: "Portfolio Content",
  projectId: "f8x4ga2e",
  dataset: "production",
  plugins: [structureTool({ structure: blogStructure })],
  schema: { types: schemaTypes },
});
