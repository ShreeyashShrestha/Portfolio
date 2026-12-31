"use client";
import { NavLinks } from "@/constant/constant";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BiDownload } from "react-icons/bi";
import { FaCode } from "react-icons/fa";
import { HiBars3BottomRight } from "react-icons/hi2";
import { ChevronDown } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

type Props = {
  openNav: () => void;
};

const Nav = ({ openNav }: Props) => {
  const pathname = usePathname();
  const [navBg, setNavBg] = useState(false);
  const [blogsOpen, setBlogsOpen] = useState(false);
  const navTextClass = navBg ? "text-card-foreground" : "text-foreground";

  useEffect(() => {
    const handler = () => {
      if (window.scrollY >= 90) {
        setNavBg(true);
      }
      if (window.scrollY < 90) {
        setNavBg(false);
      }
    };
    window.addEventListener("scroll", handler);

    return () => {
      window.removeEventListener("scroll", handler);
    };
  }, []);

  return (
    <div
      className={`transition-all ${navBg ? "bg-card shadow-md" : ""} duration-200 h-20 md:h-[12vh] z-[10000] fixed inset-x-0 top-0 w-full`}
    >
      <div className="flex items-center h-full justify-between w-[90%] mx-auto">
        {/* logo */}
        <Link href="/" aria-label="Shreeyash home" className="flex items-center space-x-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
          <div className="w-10 h-10 bg-foreground rounded-full flex items-center justify-center flex-col">
            <FaCode className="w-5 h-5 text-background" />
          </div>
          <h1 className={`text-xl hidden sm:block md:text-2xl ${navTextClass} font-bold`}>
            Shreeyash
          </h1>
        </Link>
        {/* navLinks */}
        <div className="hidden lg:flex items-center space-x-10">
          {NavLinks.map((link) => {
            if (link.Label === "Blogs") return null;
            const className = `text-base hover:text-brand ${navTextClass} font-medium transition-all duration-200`;
            const label = <p>{link.Label}</p>;

            if (link.url.startsWith("/#") && pathname !== "/") {
              return <a key={link.id} href={link.url} className={className}>{label}</a>;
            }

            return <Link key={link.id} href={link.url} className={className}>{label}</Link>;
          })}
          <div className="relative" onMouseEnter={() => setBlogsOpen(true)} onMouseLeave={() => setBlogsOpen(false)}>
            <button type="button" aria-haspopup="menu" aria-expanded={blogsOpen} onClick={() => setBlogsOpen(value => !value)} className={`inline-flex items-center gap-1 text-base hover:text-brand ${navTextClass} font-medium transition-all duration-200`}>Blogs <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${blogsOpen ? "rotate-180" : ""}`} /></button>
            {blogsOpen && <div className="absolute right-0 top-full w-48 pt-3">
              <div role="menu" className="rounded-xl border border-border bg-card p-2 shadow-lg">
                <Link role="menuitem" href="/blogs/create" onClick={() => setBlogsOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-card-foreground hover:bg-secondary">Create blog</Link>
                <Link role="menuitem" href="/blogs" onClick={() => setBlogsOpen(false)} className="block rounded-lg px-3 py-2 text-sm text-card-foreground hover:bg-secondary">Read blogs</Link>
              </div>
            </div>}
          </div>
        </div>
        {/* buttons */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* CV button */}
          <div>
            <a href="/Shreeyash_Shrestha_CV.pdf" download={true}>
              <button className="px-4 sm:px-8 py-3 sm:py-3.5 text-sm cursor-pointer rounded-lg bg-primary hover:bg-primary-hover transition-all duration-300 text-primary-foreground flex items-center space-x-2">
                <BiDownload className="w-5 h-5" />
                <span>Download CV</span>
              </button>
            </a>
          </div>

          <ThemeToggle cardSurface={navBg} />

          {/* Burger Menu */}
          <HiBars3BottomRight
            onClick={openNav}
            className={`w-8 h-8 cursor-pointer ${navTextClass} lg:hidden`}
          />
        </div>
      </div>
    </div>
  );
};

export default Nav;
