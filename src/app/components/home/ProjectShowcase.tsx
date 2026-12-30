"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { liveProjects } from "@/lib/proof";

export default function ProjectShowcase() {
  const [active, setActive] = useState(0);
  const project = liveProjects[active];
  if (!project?.desktop) return null;
  return (
    <section aria-label="Featured website projects" className="rounded-2xl border border-white/25 bg-ink-deep/95 p-3 text-white shadow-xl">
      <div className="mb-3 flex items-center justify-between gap-2 px-1">
        <span className="text-sm font-semibold">Explore our work</span>
        <div className="flex gap-1">
          {liveProjects.map((p, i) => (
            <button key={p.name} type="button" aria-label={`Show ${p.name}`} aria-pressed={active === i}
              className="grid size-10 place-items-center rounded-lg text-sm font-bold hover:bg-white/15 aria-pressed:bg-white aria-pressed:text-ink"
              onKeyDown={e=>e.stopPropagation()} onClick={()=>setActive(i)}>
              {String(i+1).padStart(2,"0")}
            </button>
          ))}
        </div>
      </div>
      <a href={project.href} target="_blank" rel="noopener noreferrer" data-track="project"
        className="block rounded-xl focus-visible:outline-2" aria-live="polite">
        <Image src={project.desktop} width={1440} height={900} unoptimized
          alt={`${project.name} website preview`} className="w-full rounded-lg" loading="eager" />
        <span className="flex items-center justify-between gap-3 px-1 pt-3 pb-1">
          <span><strong className="title block text-lg">{project.name}</strong>
          <span className="text-sm text-white/80">Visit website in a new tab</span></span>
          <ArrowUpRight aria-hidden className="shrink-0 text-signal" />
        </span>
      </a>
    </section>
  );
}
