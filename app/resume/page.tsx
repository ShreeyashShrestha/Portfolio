import Resume from "@/components/Home/Resume/Resume";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Education and Experience",
  description:
    "Shreeyash Shrestha's resume covers full-stack development, data engineering training at Dlytica Academy, a Data Science specialization in BCS (Hons), and data analytics coursework at IIMS College, Taylor's University.",
  pathname: "/resume",
});

const ResumePage = () => {
  return (
    <div className="pt-28 md:pt-[12vh]">
      <Resume />
    </div>
  );
};

export default ResumePage;
