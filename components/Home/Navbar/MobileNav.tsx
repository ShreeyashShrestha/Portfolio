"use client";

import { NavLinks } from "@/constant/constant";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CgClose } from "react-icons/cg";
import { ChevronDown } from "lucide-react";

type Props = {
  showNav: boolean;
  closeNav: () => void;
};

const MobileNav = ({ closeNav, showNav }: Props) => {
  const pathname = usePathname();
  const navOpen = showNav ? "translate-x-0" : "translate-x-[100%]";
  const [blogsOpen, setBlogsOpen] = useState(false);

  return (
    <div>
      {/* overlay */}
      <div
        className={`fixed insert-0 ${navOpen} transform transition-all right-0 duration-500 z-[100002] bg-black opacity-70 w-full h-screen`}
      ></div>

      {/* navLinks */}
      <div
        className={`text-card-foreground ${navOpen} fixed justify-center flex flex-col h-full transform transition-all duration-500 delay-300 w-[80%] sm:w-[60%] bg-card space-y-6 z-[100050] right-0`}
      >
        {NavLinks.map((link) => {
          if (link.Label === "Blogs") return null;
          const label = <p className="w-fit text-xl ml-12 border-b-[1.5px] pb-1 border-current sm:text-[30px]">{link.Label}</p>;

          if (link.url.startsWith("/#") && pathname !== "/") {
            return <a key={link.id} href={link.url} onClick={closeNav}>{label}</a>;
          }

          return <Link key={link.id} href={link.url} onNavigate={closeNav}>{label}</Link>;
        })}
        <div className="ml-12">
          <button type="button" aria-expanded={blogsOpen} onClick={() => setBlogsOpen(value => !value)} className="inline-flex items-center gap-2 border-b-[1.5px] pb-1 text-xl sm:text-[30px]">Blogs <ChevronDown aria-hidden="true" className={`h-5 w-5 transition-transform ${blogsOpen ? "rotate-180" : ""}`} /></button>
          {blogsOpen && <div className="mt-3 flex flex-col gap-3 pl-4">
            <Link href="/blogs/create" onNavigate={closeNav} className="text-base hover:text-brand">Create blog</Link>
            <Link href="/blogs" onNavigate={closeNav} className="text-base hover:text-brand">Read published blogs</Link>
          </div>}
        </div>

        {/* cross icon */}
        <CgClose
          onClick={closeNav}
          className="absolute top-[0.7rem] right-[1.4rem] sm:w-8 sm:h-8 w-8 h-6"
        />
      </div>
    </div>
  );
};

export default MobileNav;
