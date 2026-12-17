import type { StructureResolver } from "sanity/structure";

export const blogStructure: StructureResolver = (S) => S.list()
  .title("Content")
  .items([
    S.listItem()
      .title("Pending blog submissions")
      .id("pending-blog-submissions")
      .child(S.documentList()
        .title("Pending blog submissions")
        .filter('_type == "blog" && status == "pending"')
        .apiVersion("2025-02-19")),
    S.listItem()
      .title("All visitor blogs")
      .id("all-visitor-blogs")
      .child(S.documentTypeList("blog").title("All visitor blogs")),
    S.divider(),
    ...S.documentTypeListItems().filter((item) => item.getId() !== "blog"),
  ]);
