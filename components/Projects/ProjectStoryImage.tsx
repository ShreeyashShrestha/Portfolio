"use client";

import Image from "next/image";
import { Minus, Plus, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function ProjectStoryImage({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!open) return;
    const modal = dialog.current;
    const previousOverflow = document.body.style.overflow;
    modal?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      modal?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const close = () => {
    setZoom(1);
    setOpen(false);
  };
  const changeZoom = (amount: number) => setZoom(value => Math.min(3, Math.max(1, Math.round((value + amount) * 100) / 100)));
  const controlClass = "grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-black/80 text-white transition hover:border-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-40";

  return <figure className="my-8">
    <button type="button" onClick={() => { setZoom(1); setOpen(true); }} aria-label={`Open image: ${alt}`} aria-haspopup="dialog"
      className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-border bg-inset focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
      <Image src={src} alt={alt} width={1200} height={800} unoptimized className="h-auto max-h-[42rem] w-full object-contain transition-opacity group-hover:opacity-90" />
    </button>
    {caption && <figcaption className="mt-2 text-center text-sm text-muted-foreground">{caption}</figcaption>}

    <dialog ref={dialog} aria-label={`Enlarged image: ${alt}`} onClose={close}
      onClick={event => { if (event.target === event.currentTarget) close(); }}
      className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none border-0 bg-black/95 p-4 text-white backdrop:bg-black/95 open:flex open:flex-col open:items-center open:justify-center md:p-8">
      {open && <>
        <button type="button" autoFocus onClick={close} aria-label="Close enlarged image" className={`${controlClass} absolute right-4 top-4 z-10`}><X size={23} /></button>
        <div className="flex max-h-[80dvh] min-h-0 w-full flex-1 items-center justify-center overflow-auto">
          <Image src={src} alt={alt} width={1600} height={1200} unoptimized
            style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
            className="h-auto max-h-[75dvh] w-auto max-w-full object-contain transition-transform duration-150" />
        </div>
        {caption && <p className="mt-3 max-w-4xl text-center text-sm text-slate-300">{caption}</p>}
        <div className="mt-4 flex items-center gap-3">
          <button type="button" onClick={() => changeZoom(-0.25)} disabled={zoom <= 1} aria-label="Zoom out" className={controlClass}><Minus size={20} /></button>
          <span aria-live="polite" className="min-w-14 text-center text-sm tabular-nums text-slate-300">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => changeZoom(0.25)} disabled={zoom >= 3} aria-label="Zoom in" className={controlClass}><Plus size={20} /></button>
          <button type="button" onClick={() => setZoom(1)} disabled={zoom === 1} aria-label="Reset zoom" className={controlClass}><RotateCcw size={18} /></button>
        </div>
      </>}
    </dialog>
  </figure>;
}
