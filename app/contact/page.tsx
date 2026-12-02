import Contact from "@/components/Home/Contact/Contact";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Contact",
  description:
    "Contact Shreeyash Shrestha in Kathmandu, Nepal, about full-stack web development, data engineering, or analytics projects.",
  pathname: "/contact",
});

const ContactPage = () => {
  return (
    <div className="pt-28 md:pt-[12vh]">
      <Contact />
    </div>
  );
};

export default ContactPage;
