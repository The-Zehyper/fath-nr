'use client';

import Image from 'next/image';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { projects } from '@/lib/content';
import type { PointerEvent as ReactPointerEvent } from 'react';

type Project = (typeof projects)[number];

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(pointerY, [0, 1], [5, -5]), { stiffness: 180, damping: 20 });
  const rotateY = useSpring(useTransform(pointerX, [0, 1], [-6, 6]), { stiffness: 180, damping: 20 });

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width);
    pointerY.set((event.clientY - rect.top) / rect.height);
  };
  const reset = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  return (
    <motion.article
      className={`project-item project-${index + 1}`}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      data-cursor="Explore"
    >
      <div className="project-media" data-image-reveal>
        <Image
          src={project.image}
          alt={project.imageAlt}
          fill
          sizes="(max-width: 760px) 100vw, 55vw"
          className="project-image"
          priority={index < 2}
        />
        <span className="project-image-index">{project.number} / 05</span>
        <span className="project-image-arrow"><ArrowUpRight size={18} strokeWidth={1.5} /></span>
      </div>
      <div className="project-details" data-reveal>
        <div>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
        </div>
        <span>{project.category}</span>
      </div>
    </motion.article>
  );
}
