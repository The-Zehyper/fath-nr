'use client';

import { useCallback, useState } from 'react';
import { ArrowDown, ArrowUpRight, MoveUpRight } from 'lucide-react';
import { LenisProvider } from '@/components/LenisProvider';
import { ScrollMotion } from '@/components/ScrollMotion';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Navigation } from '@/components/Navigation';
import { CustomCursor } from '@/components/CustomCursor';
import { SceneShell } from '@/components/SceneShellLoader';
import {
  AboutScene,
  ContactScene,
  FooterScene,
  HeroScene,
  ProjectsScene,
  SkillsScene,
} from '@/components/scenes/SceneWorlds';
import { SplitText, SectionHeading } from '@/components/SplitText';
import { WorldBackground } from '@/components/WorldBackgroundLoader';
import { AudioPlayer } from '@/components/AudioPlayer';
import { ProjectCard } from '@/components/ProjectCard';
import { ContactForm } from '@/components/ContactForm';
import { projects, site, socials, stack } from '@/lib/content';

function SocialGlyph({ type }: { type: string }) {
  if (type === 'instagram') return <span className="social-glyph instagram-glyph">◎</span>;
  if (type === 'tiktok') return <span className="social-glyph tiktok-glyph">♪</span>;
  if (type === 'channel') return <span className="social-glyph channel-glyph">↗</span>;
  return <span className="social-glyph whatsapp-glyph">W</span>;
}

export function ClientExperience() {
  const [showLoader, setShowLoader] = useState(true);
  const finishLoading = useCallback(() => setShowLoader(false), []);

  return (
    <LenisProvider>
      {showLoader ? <LoadingScreen onComplete={finishLoading} /> : null}
      <ScrollMotion />
      <WorldBackground />
      <Navigation />
      <CustomCursor />

      <main>
        <section className="hero-section" id="home">
          <div className="hero-grid-overlay" aria-hidden="true" />
          <div className="hero-index" aria-hidden="true">A / 26</div>
          <SceneShell className="hero-scene" interactive><HeroScene /></SceneShell>
          <div className="page-container hero-container">
            <div className="hero-copy">
              <p className="hero-eyebrow" data-reveal><span className="live-dot" /> PERSONAL PORTFOLIO <span className="eyebrow-rule" /> 2026</p>
              <h1 className="hero-title">
                <span className="hero-name-first"><SplitText>Alfath</SplitText></span>
                <span className="hero-name-last"><SplitText>Nurrahman</SplitText><b>.</b></span>
              </h1>
              <p className="hero-description" data-reveal>
                Pelajar yang senang mengeksplorasi web, ide kreatif, dan pengalaman digital. Ini ruang untuk karya, percobaan, dan hal-hal baru yang sedang saya pelajari.
              </p>
              <div className="hero-actions" data-reveal>
                <a className="button-primary" href="#projects" data-cursor="Explore">EXPLORE MY WORK <MoveUpRight size={16} /></a>
                <a className="button-text" href="#about">GET TO KNOW ME <span>↘</span></a>
              </div>
              <div className="hero-bottom-meta" data-reveal>
                <span>STUDENT / DIGITAL EXPLORER</span>
                <span>INDONESIA&nbsp; · &nbsp;07° S</span>
              </div>
            </div>
            <div className="hero-side-label" data-reveal>
              <span className="side-label-line" />
              <span>FORM / FUNCTION / FEELING</span>
            </div>
          </div>
          <a className="scroll-cue" href="#about" aria-label="Scroll to about section">
            <span>SCROLL TO DISCOVER</span><ArrowDown size={15} strokeWidth={1.5} />
          </a>
          <div className="hero-footnote">SELECTED EXPERIMENTS & PERSONAL WORKS</div>
        </section>

        <section className="about-section section-shell" id="about">
          <div className="page-container about-layout">
            <div className="about-content">
              <SectionHeading index="01" eyebrow="A LITTLE INTRODUCTION">
                <SplitText>Saya, dalam</SplitText><br /><SplitText>beberapa kata.</SplitText>
              </SectionHeading>
              <div className="about-body" data-reveal>
                <p className="about-lead">Halo, saya Alfath. Saya seorang pelajar yang menyukai pelajaran PJOK, olahraga, dan berenang.</p>
                <p>Di luar aktivitas belajar, saya juga senang bereksperimen dengan website, aplikasi, musik, dan hal-hal baru di dunia digital. Setiap project adalah ruang kecil untuk mencoba, memahami, lalu membuat sesuatu dengan cara saya sendiri.</p>
              </div>
              <div className="about-detail" data-reveal>
                <span className="detail-number">01—03</span>
                <span className="detail-caption">CURIOUS BY NATURE<br />LEARNING BY MAKING</span>
              </div>
              <AudioPlayer />
            </div>
            <div className="about-visual">
              <div className="visual-caption visual-caption-top"><span>FIG. 01</span><span>FORM IN MOTION</span></div>
              <SceneShell className="about-scene"><AboutScene /></SceneShell>
              <div className="visual-caption visual-caption-bottom"><span>AN EXPERIMENT IN DIGITAL SPACE</span><span>01 / 06</span></div>
            </div>
          </div>
        </section>

        <section className="skills-section section-shell" id="skills">
          <div className="page-container skills-layout">
            <div className="skills-copy">
              <SectionHeading index="02" eyebrow="THE TOOLBOX">
                <SplitText>Tools, ideas</SplitText><br /><SplitText>& curiosity.</SplitText>
              </SectionHeading>
              <p className="skills-description" data-reveal>
                Saya suka memadukan struktur, visual, dan interaksi. Stack di bawah adalah teknologi yang dipakai untuk membangun pengalaman portfolio ini.
              </p>
              <div className="stack-list" data-reveal>
                {stack.map((item, index) => (
                  <div className="stack-row" key={item.name}>
                    <span className="stack-index">0{index + 1}</span>
                    <span className="stack-name">{item.name}</span>
                    <span className="stack-group">{item.group}</span>
                    <ArrowUpRight size={14} strokeWidth={1.4} />
                  </div>
                ))}
              </div>
              <p className="stack-footnote" data-reveal>BUILT WITH A MIX OF CODE & CURIOSITY.</p>
            </div>
            <div className="skills-visual">
              <div className="skills-visual-top"><span>ORBIT / 002</span><span>HOVER THE NODES</span></div>
              <SceneShell className="skills-scene" interactive><SkillsScene /></SceneShell>
              <div className="skills-visual-bottom"><span>INTERACTIVE TOOL ORBIT</span><span>360°</span></div>
            </div>
          </div>
        </section>

        <section className="projects-section section-shell" id="projects">
          <SceneShell className="projects-scene"><ProjectsScene /></SceneShell>
          <div className="page-container projects-container">
            <div className="projects-heading-row">
              <SectionHeading index="03" eyebrow="SELECTED PROJECTS" note="A collection of experiments, interfaces, and small digital worlds I have worked on.">
                <SplitText>Selected</SplitText><br /><SplitText>work</SplitText><span className="heading-period">.</span>
              </SectionHeading>
              <div className="projects-count" data-reveal><strong>05</strong><span>PROJECTS<br />ON DISPLAY</span></div>
            </div>
            <div className="projects-grid">
              {projects.map((project, index) => <ProjectCard key={project.number} project={project} index={index} />)}
            </div>
            <div className="projects-footer" data-reveal>
              <span>MORE IDEAS ARE ALWAYS IN PROGRESS</span>
              <span className="projects-footer-line" data-draw-line />
              <span>END OF SELECTION / 2026</span>
            </div>
          </div>
        </section>

        <section className="contact-section section-shell" id="contact">
          <SceneShell className="contact-scene"><ContactScene /></SceneShell>
          <div className="page-container contact-container">
            <div className="contact-heading">
              <SectionHeading index="04" eyebrow="OPEN A CONVERSATION" note="Punya ide, pertanyaan, atau ingin menyapa? Kirim pesan lewat form ini.">
                <SplitText>Let&apos;s make</SplitText><br /><SplitText>something</SplitText> <i><SplitText>real.</SplitText></i>
              </SectionHeading>
              <a className="contact-email" href={`mailto:${site.email}`} data-cursor="Email">
                <span>{site.email}</span><ArrowUpRight size={20} strokeWidth={1.4} />
              </a>
              <div className="contact-socials" data-reveal>
                {socials.map((social) => (
                  <a key={social.href} href={social.href} target="_blank" rel="noreferrer" aria-label={`${social.label}: ${social.detail}`}>
                    <SocialGlyph type={social.type} />
                    <span>{social.label}</span>
                    <ArrowUpRight size={13} />
                  </a>
                ))}
              </div>
            </div>
            <div className="contact-form-wrap" data-reveal>
              <div className="form-heading"><span>WRITE A NOTE</span><span>FORM / 01</span></div>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <SceneShell className="footer-scene"><FooterScene /></SceneShell>
        <div className="page-container footer-container">
          <div className="footer-topline"><span>ALFATH NURRAHMAN</span><span>THANK YOU FOR BEING HERE</span></div>
          <p className="footer-bigline">Stay curious<span>.</span></p>
          <div className="footer-bottomline">
            <span>© 2026 / 2027 ALFATH NURRAHMAN</span>
            <a href="#home">BACK TO TOP <ArrowUpRight size={14} /></a>
            <span>DESIGNED IN MOTION</span>
          </div>
        </div>
      </footer>
    </LenisProvider>
  );
}
