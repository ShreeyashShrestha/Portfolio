import Services from "@/components/Home/Services/Services";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Web Development and Data Engineering Services",
  description:
    "Web development, backend APIs, database design, data pipelines, dashboards, and analytics services from Shreeyash Shrestha.",
  pathname: "/services",
});

const ServicePage = () => {
  return (
    <div className="pt-28 md:pt-[12vh]">
      <Services />
    </div>
  );
};

export default ServicePage;
