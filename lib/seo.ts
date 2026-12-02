import type { Metadata } from "next";

export const SITE_URL = "https://www.shreeyashshrestha.com.np";

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

export function createPageMetadata({
  title,
  description,
  pathname,
}: {
  title: string;
  description: string;
  pathname: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: pathname },
  };
}

export const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Shreeyash Shrestha",
  url: SITE_URL,
  jobTitle: "Full-Stack Web Developer",
  description:
    "Full-stack web developer with data engineering training from Dlytica Academy and a Data Science specialization in the BCS (Hons) program at IIMS College.",
  knowsAbout: [
    "Full-Stack Web Development",
    "Data Engineering",
    "Data Science",
    "Data Analytics",
  ],
  sameAs: [
    "https://github.com/ShreeyashShrestha",
    "https://www.linkedin.com/in/shreeyash-shrestha-169a67367/",
    "https://www.facebook.com/shreeyash.shrestha.7/",
    "https://www.instagram.com/shreeyashshresthaa/",
  ],
} as const;
