import WorkProjects from "@/components/Projects/WorkProjects";
import { getProjects } from "@/lib/sanity/projects";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Projects and Work",
  description:
    "Explore web development and data projects by Shreeyash Shrestha, with project summaries, technologies, and case studies.",
  pathname: "/work",
});

export const dynamic = "force-dynamic";

const WorkPage = async () => {
  return (
    <div className="pt-28 md:pt-[12vh]">
      <WorkProjects projects={await getProjects()} />
    </div>
  );
};

export default WorkPage;
