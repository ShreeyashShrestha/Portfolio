"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Folder, { type FolderEntry } from "@/components/Home/Certificates/Folder";
import { isDarkMode, subscribeToTheme } from "@/lib/theme";

const serverIsDarkMode = () => false;

const certificates: FolderEntry[] = [
  {
    title: "Data Engineering with AI",
    content: (
      <div className="absolute inset-0 flex items-center justify-center">
        <img
          src="/Images/dlytica-data-engineering.png"
          alt="Certificate for completing professional Data Engineering with AI training and internship at DLYTICA"
          draggable={false}
          className="h-full w-full object-contain"
        />
      </div>
    ),
  },
  {
    title: "Ethical Hacking",
    content: (
      <div className="absolute inset-0 flex items-center justify-center">
        <img
          src="/Images/ethical-hacking.png"
          alt="Certificate of achievement for completing 60 hours of Ethical Hacking training at Broadway Infosys and IIMS College"
          draggable={false}
          className="h-full w-full object-contain"
        />
      </div>
    ),
  },
];

export default function Certificates() {
  const isDark = useSyncExternalStore(subscribeToTheme, isDarkMode, serverIsDarkMode);
  const [folderColor, setFolderColor] = useState("#3d8bff");

  useEffect(() => {
    setFolderColor(isDark ? "#eab308" : "#e1793e");
  }, [isDark]);

  return (
    <section
      id="certificates"
      aria-labelledby="certificates-heading"
      className="relative overflow-hidden px-5 py-12 md:py-16"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-center text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand">
          Learning and recognition
        </p>
        <h2
          id="certificates-heading"
          className="mt-3 text-3xl font-bold text-foreground md:text-4xl xl:text-5xl"
        >
          My <span className="text-brand">Certificates</span>
        </h2>
        <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
          A few milestones from my training in data engineering and ethical hacking.
          Open the folder to explore each certificate.
        </p>

        <div className="mt-12 flex min-h-64 w-full items-center justify-center md:min-h-80">
          <div className="scale-100 md:scale-125">
            <Folder
              label="Certificates"
              items={certificates}
              mode="flap"
              variant="solid"
              color={folderColor}
              paperColor="transparent"
              theme="light"
              layout="spread"
              size={1.05}
              draggable={true}
              zoomOnClick
            />
          </div>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          Click the folder to open it. Select a page to zoom in.
        </p>
      </div>
    </section>
  );
}
