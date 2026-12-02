import Home from "@/components/Home/Home";
import { getProjects } from "@/lib/sanity/projects";
import { personJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

const HomePage = async () => {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Home projects={await getProjects()} />
    </>
  );
};

export default HomePage;
