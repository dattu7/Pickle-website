'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { ScrollStage, TiltCard, Rise, useCanHover } from '@/components/motion/Motion3D';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Leaf, Heart, Truck, ShieldCheck, Sun, Sprout, Package, ChefHat, Phone, Sparkles, Globe2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue, useReducedMotion, MotionValue } from 'framer-motion';

const SPRING = { stiffness: 90, damping: 22, mass: 0.6 };

function useLayer(smx: MotionValue<number>, smy: MotionValue<number>, progress: MotionValue<number>, depth: number) {
  const x = useTransform(smx, [-0.5, 0.5], [-depth, depth]);
  const y = useTransform([smy, progress], ([m, p]: number[]) => m * depth * 2 - p * depth * 3);
  return { x, y };
}

/* ─── Hero 3D stage: layered photos at different depths ───────────────────── */
function HeroStage({ progress }: { progress: MotionValue<number> }) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const canHover = useCanHover();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 18 });
  const smy = useSpring(my, { stiffness: 60, damping: 18 });

  // Scroll: the whole stage tips back and sinks as the hero scrolls away
  const scrollRotX = useTransform(progress, [0, 1], [0, 32]);
  const scrollRotZ = useTransform(progress, [0, 1], [0, -4]);
  const scrollY = useTransform(progress, [0, 1], [0, 140]);
  const scrollScale = useTransform(progress, [0, 1], [1, 0.86]);
  // Mouse: gentle orbit
  const mouseRotY = useTransform(smx, [-0.5, 0.5], [-12, 12]);
  const mouseRotX = useTransform(smy, [-0.5, 0.5], [8, -8]);
  const rotateX = useTransform([scrollRotX, mouseRotX], ([a, b]: number[]) => a + b);

  // Per-layer parallax depth (the further the layer, the less it moves)
  const back = useLayer(smx, smy, progress, 14);
  const mid = useLayer(smx, smy, progress, 26);
  const front = useLayer(smx, smy, progress, 44);
  const seal = useLayer(smx, smy, progress, 60);

  const onMove = (e: React.MouseEvent) => {
    if (reduce || !canHover) return;
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => { mx.set(0); my.set(0); };

  const pop = (delay: number, z: number) =>
    reduce ? {} : {
      initial: { opacity: 0, z: z - 260, rotateY: -25 },
      animate: { opacity: 1, z, rotateY: 0 },
      transition: { type: 'spring' as const, stiffness: 60, damping: 16, delay },
    };

  return (
    <div className="hero-stage" ref={ref} onMouseMove={onMove} onMouseLeave={onLeave}>
      <motion.div
        className="hero-stage-inner"
        style={reduce ? undefined : { rotateX, rotateY: mouseRotY, rotateZ: scrollRotZ, y: scrollY, scale: scrollScale }}
      >
        <div className="hero-ring" style={{ inset: '4% 6%', transform: 'translateZ(-160px)' }} />
        <div className="hero-ring" style={{ inset: '16% 18%', transform: 'translateZ(-90px)', borderStyle: 'solid', borderColor: 'rgba(201,154,62,0.25)' }} />

        {/* back-right photo */}
        <motion.div className="hero-layer" style={{ width: '46%', aspectRatio: '1 / 1.15', right: '2%', top: '2%', x: back.x, y: back.y }} {...pop(0.25, -120)}>
          <Image src="/images/chicken.png" alt={t('special.items.chicken')} fill sizes="(max-width: 960px) 45vw, 22vw" priority />
        </motion.div>

        {/* center hero photo */}
        <motion.div className="hero-layer" style={{ width: '62%', aspectRatio: '4 / 4.6', left: '16%', top: '14%', x: mid.x, y: mid.y, borderWidth: 8 }} {...pop(0.05, 0)}>
          <Image src="/images/mango.png" alt={t('special.items.avakaya')} fill sizes="(max-width: 960px) 60vw, 32vw" priority />
        </motion.div>

        {/* front-left photo */}
        <motion.div className="hero-layer" style={{ width: '38%', aspectRatio: '1 / 1', left: '0%', bottom: '4%', x: front.x, y: front.y }} {...pop(0.45, 110)}>
          <Image src="/images/Gongura.png" alt={t('special.items.gongura')} fill sizes="(max-width: 960px) 38vw, 18vw" />
        </motion.div>

        {/* floating tags */}
        <motion.div className="hero-tag" style={{ right: '0%', bottom: '18%', x: front.x, y: front.y }} {...pop(0.7, 150)}>
          <span className="ic"><Leaf size={17} /></span> {t('home.tagNatural')}
        </motion.div>
        <motion.div className="hero-tag" style={{ left: '4%', top: '6%', x: mid.x, y: mid.y }} {...pop(0.85, 80)}>
          <span className="ic"><Sparkles size={17} /></span> {t('home.tagFresh')}
        </motion.div>

        {/* seal */}
        <motion.div className="hero-seal" style={{ right: '10%', top: '44%', x: seal.x, y: seal.y }} {...pop(1, 190)}>
          <div>
            <strong>3</strong>
            <span>{t('home.since')}</span>
          </div>
        </motion.div>

        {/* spice specks at different depths */}
        {[
          { l: '12%', t: '30%', s: 10, c: 'var(--chilli)', z: 200 },
          { l: '86%', t: '8%', s: 7, c: 'var(--gold)', z: 120 },
          { l: '70%', t: '88%', s: 12, c: 'var(--terracotta)', z: 240 },
          { l: '40%', t: '4%', s: 6, c: 'var(--leaf)', z: 60 },
          { l: '94%', t: '64%', s: 8, c: 'var(--chilli)', z: 170 },
        ].map((d, i) => (
          <motion.span
            key={i}
            className="spice"
            style={{ left: d.l, top: d.t, width: d.s, height: d.s, background: d.c, x: seal.x, z: d.z }}
            animate={reduce ? undefined : { y: [0, -12, 0] }}
            transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </motion.div>
    </div>
  );
}

/* ─── Scroll-velocity band of pickle names ────────────────────────────────── */
function NameBand() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const p = useSpring(scrollYProgress, SPRING);
  const x1 = useTransform(p, [0, 1], ['0%', '-30%']);
  const x2 = useTransform(p, [0, 1], ['-30%', '0%']);
  const names = [t('special.items.avakaya'), t('special.items.gongura'), t('special.items.chicken'), t('special.items.prawns'), t('special.items.ginger'), 'Nimmakaya', 'Karivepaku Podi', 'Usirikaya'];
  const row = [...names, ...names, ...names];
  return (
    <div ref={ref} style={{ overflow: 'hidden', padding: '2.5rem 0' }}>
      <div className="band">
        <motion.div className="band-row" style={reduce ? undefined : { x: x1 }}>
          {row.map((n, i) => (<span key={i}>{n} <span className="sep">✦</span></span>))}
        </motion.div>
        <motion.div className="band-row outline" style={reduce ? undefined : { x: x2 }}>
          {row.map((n, i) => (<span key={i}>{n} <span className="sep">✦</span></span>))}
        </motion.div>
      </div>
    </div>
  );
}

/* ─── Story with depth-parallax collage ───────────────────────────────────── */
function Story() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const p = useSpring(scrollYProgress, SPRING);
  const y1 = useTransform(p, [0, 1], [60, -60]);
  const y2 = useTransform(p, [0, 1], [140, -120]);
  const rotY = useTransform(p, [0, 0.5, 1], [-18, 0, 10]);
  const rotX = useTransform(p, [0, 0.5, 1], [10, 0, -6]);
  const noteY = useTransform(p, [0, 1], [180, -80]);

  const titleWords = t('about.title').split(' ');
  return (
    <section id="about" className="section" ref={ref} style={{ overflow: 'hidden' }}>
      <div className="container story-grid">
        <div className="story-visual">
          <motion.div style={reduce ? { position: 'absolute', inset: 0 } : { position: 'absolute', inset: 0, rotateY: rotY, rotateX: rotX, transformStyle: 'preserve-3d' }}>
            <motion.div className="story-photo" style={{ width: '72%', height: '78%', left: 0, top: 0, y: reduce ? 0 : y1 }}>
              <Image src="/images/background1.png" alt={t('about.authentic')} fill sizes="(max-width: 900px) 70vw, 36vw" />
            </motion.div>
            <motion.div className="story-photo" style={{ width: '48%', height: '52%', right: 0, bottom: '6%', y: reduce ? 0 : y2, z: 80 }}>
              <Image src="/images/lemon.png" alt="Nimmakaya" fill sizes="(max-width: 900px) 48vw, 24vw" />
            </motion.div>
            <motion.div className="story-note" style={{ y: reduce ? 0 : noteY, z: 140 }}>
              <strong>{t('about.authentic')}</strong>
              <span>{t('about.grinding')}</span>
            </motion.div>
          </motion.div>
        </div>

        <div>
          <Rise><span className="eyebrow">{t('about.roots')}</span></Rise>
          <Rise delay={0.05}>
            <h2>
              {titleWords.slice(0, 3).join(' ')}{' '}
              <span className="italic-accent">{titleWords.slice(3).join(' ')}</span>
            </h2>
          </Rise>
          <Rise delay={0.1}><p style={{ fontSize: '1.05rem' }}>{t('about.p1')}</p></Rise>
          <Rise delay={0.15}><p style={{ fontSize: '1.05rem', marginBottom: '2rem' }}>{t('about.p2')}</p></Rise>
          <Rise delay={0.2}>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <span className="chip"><Leaf size={15} /> {t('whyChoose.farmFresh.title')}</span>
              <span className="chip"><Globe2 size={15} /> {t('hero.shipping')}</span>
              <span className="chip"><ShieldCheck size={15} /> {t('whyChoose.noPreservatives.title')}</span>
            </div>
          </Rise>
        </div>
      </div>
    </section>
  );
}

/* ─── Process: steps flip into place, progress line fills with scroll ─────── */
function ProcessStep({ progress, index, icon, title, desc }: { progress: MotionValue<number>; index: number; icon: React.ReactNode; title: string; desc: string }) {
  const reduce = useReducedMotion();
  const start = 0.08 + index * 0.12;
  const rotateY = useTransform(progress, [start, start + 0.22], [75, 0]);
  const z = useTransform(progress, [start, start + 0.22], [-220, 0]);
  const opacity = useTransform(progress, [start, start + 0.15], [0, 1]);
  return (
    <motion.div className="process-step" style={reduce ? undefined : { rotateY, z, opacity, transformPerspective: 1100 }}>
      <div className="process-dot">{icon}</div>
      <div className="process-card">
        <span className="num">0{index + 1}</span>
        <h3>{title}</h3>
        <p>{desc}</p>
      </div>
    </motion.div>
  );
}

function Process() {
  const { t } = useLanguage();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const p = useSpring(scrollYProgress, SPRING);
  const line = useTransform(p, [0.1, 0.9], [0, 1]);
  const steps = [
    { icon: <Sprout size={26} />, key: 'harvest' },
    { icon: <Sun size={26} />, key: 'sundry' },
    { icon: <ChefHat size={26} />, key: 'grind' },
    { icon: <Package size={26} />, key: 'seal' },
  ];
  return (
    <section className="section section-alt" ref={ref}>
      <div className="container">
        <div className="section-head">
          <Rise><span className="eyebrow center">{t('process.eyebrow')}</span></Rise>
          <Rise delay={0.05}><h2>{t('process.title')}</h2></Rise>
          <Rise delay={0.1}><p>{t('process.subtitle')}</p></Rise>
        </div>
        <div className="process-track">
          <div className="process-line"><motion.div style={{ scaleX: line }} /></div>
          {steps.map((s, i) => (
            <ProcessStep key={s.key} progress={p} index={i} icon={s.icon} title={t(`process.${s.key}.title`)} desc={t(`process.${s.key}.desc`)} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────────── */
export default function Home() {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroRaw } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroP = useSpring(heroRaw, SPRING);
  const copyY = useTransform(heroP, [0, 1], [0, -120]);
  const copyOpacity = useTransform(heroP, [0, 0.8], [1, 0]);
  const copyRotX = useTransform(heroP, [0, 1], [0, -14]);
  const watermarkX = useTransform(heroP, [0, 1], ['0%', '-18%']);

  const features = [
    { icon: <Leaf size={26} />, title: t('whyChoose.farmFresh.title'), desc: t('whyChoose.farmFresh.desc') },
    { icon: <Heart size={26} />, title: t('whyChoose.traditional.title'), desc: t('whyChoose.traditional.desc') },
    { icon: <ShieldCheck size={26} />, title: t('whyChoose.noPreservatives.title'), desc: t('whyChoose.noPreservatives.desc') },
    { icon: <Truck size={26} />, title: t('whyChoose.villageToCity.title'), desc: t('whyChoose.villageToCity.desc') },
  ];

  const featuredItems = [
    { id: '1', name: t('special.items.avakaya'), telugu: 'ఆవకాయ', price: 300, price1kg: 600, rating: 5, reviews: 150, image: '/images/mango.png', category: 'Veg' },
    { id: '12', name: t('special.items.chicken'), telugu: 'కోడి పచ్చడి', price: 400, price1kg: 800, rating: 5, reviews: 98, image: '/images/chicken.png', category: 'Non-veg' },
    { id: '4', name: t('special.items.gongura'), telugu: 'గోంగూర', price: 275, price1kg: 550, rating: 4, reviews: 112, image: '/images/Gongura.png', category: 'Veg' },
    { id: '7', name: t('special.items.ginger'), telugu: 'అల్లం పచ్చడి', price: 250, price1kg: 500, rating: 5, reviews: 80, image: '/images/Ginger.png', category: 'Veg' },
    { id: '16', name: t('special.items.prawns'), telugu: 'రొయ్యల పచ్చడి', price: 500, price1kg: 1000, rating: 5, reviews: 105, image: '/images/prawns.png', category: 'Non-veg' },
  ];

  const stats = [
    { value: '500+', label: t('home.stats.customers') },
    { value: '25+', label: t('home.stats.varieties') },
    { value: '100%', label: t('home.stats.natural') },
    { value: '3 Gen', label: t('home.stats.family') },
  ];

  const titleWords = t('hero.title').split(' ');
  const enter = (delay: number) => reduce ? {} : {
    initial: { opacity: 0, y: 36, rotateX: 40 },
    animate: { opacity: 1, y: 0, rotateX: 0 },
    transition: { type: 'spring' as const, stiffness: 70, damping: 16, delay },
  };

  return (
    <main>
      <Navbar />

      {/* ═══════════ HERO ═══════════ */}
      <section className="hero" ref={heroRef}>
        <div className="hero-bg" />
        <motion.div className="hero-watermark" aria-hidden style={reduce ? undefined : { x: watermarkX }}>పచ్చళ్లు</motion.div>

        <div className="container hero-grid">
          <motion.div className="hero-copy" style={reduce ? undefined : { y: copyY, opacity: copyOpacity, rotateX: copyRotX, transformPerspective: 1200, transformOrigin: '50% 100%' }}>
            <motion.span className="eyebrow" {...enter(0.05)} style={{ transformPerspective: 800 }}>{t('home.eyebrow')}</motion.span>
            <motion.h1 className="hero-title" {...enter(0.15)} style={{ transformPerspective: 800 }}>
              <span className="line">{titleWords[0]}</span>
              <span className="line italic-accent">{titleWords.slice(1).join(' ')}</span>
            </motion.h1>
            <motion.p className="hero-sub" {...enter(0.25)}>{t('hero.subtitle')}</motion.p>
            <motion.p className="hero-desc" {...enter(0.32)}>{t('hero.description')}</motion.p>
            <motion.p className="hero-quote" {...enter(0.38)}>{t('hero.quote')}</motion.p>
            <motion.div className="hero-ctas" {...enter(0.45)}>
              <Link href="/shop" className="btn btn-primary btn-lg">
                {t('hero.orderNow')} <ArrowRight size={19} />
              </Link>
              <a href="#process" className="btn btn-ghost btn-lg">
                {t('hero.watchProcess')}
              </a>
            </motion.div>
            <motion.div className="hero-stats" {...enter(0.55)}>
              {stats.map((s) => (
                <div className="hero-stat" key={s.label}>
                  <strong>{s.value}</strong>
                  <span>{s.label}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <HeroStage progress={heroP} />
        </div>

        <div className="scroll-cue" aria-hidden>
          <span className="mouse" />
          {t('home.scroll')}
        </div>
      </section>

      <NameBand />

      {/* ═══════════ WHY CHOOSE US ═══════════ */}
      <ScrollStage className="section" intensity={0.8}>
        <div className="container">
          <div className="section-head">
            <span className="eyebrow center">{t('home.whyEyebrow')}</span>
            <h2>{t('whyChoose.title')}</h2>
            <p>{t('whyChoose.subtitle')}</p>
          </div>
          <div className="features-grid">
            {features.map((f, i) => (
              <TiltCard key={i} index={i} style={{ height: '100%' }}>
                <div className="feature-card">
                  <span className="feature-num">0{i + 1}</span>
                  <div className="feature-icon pop-z">{f.icon}</div>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              </TiltCard>
            ))}
          </div>
        </div>
      </ScrollStage>

      {/* ═══════════ SIGNATURE PICKLES ═══════════ */}
      <section className="section section-alt" id="special">
        <div className="container">
          <div className="section-head left" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5rem', flexWrap: 'wrap', maxWidth: 'none' }}>
            <div style={{ maxWidth: 640 }}>
              <Rise><span className="eyebrow">{t('special.title')}</span></Rise>
              <Rise delay={0.05}><h2 style={{ marginBottom: 0 }}>{t('special.subtitle')}</h2></Rise>
            </div>
            <Rise delay={0.1}>
              <Link href="/shop" className="btn btn-outline">
                {t('special.viewAll')} <ArrowRight size={16} />
              </Link>
            </Rise>
          </div>
          <div className="product-grid">
            {featuredItems.map((item, i) => (
              <ProductCard key={item.id} item={item} index={i} />
            ))}
          </div>
        </div>
      </section>

      <Story />

      <div id="process"><Process /></div>

      {/* ═══════════ CTA / CONTACT ═══════════ */}
      <ScrollStage className="section" id="contact" intensity={1.1}>
        <div className="container">
          <div className="cta-panel">
            <div>
              <span className="eyebrow on-dark">{t('cta.eyebrow')}</span>
              <h2>{t('cta.title')}</h2>
              <p style={{ fontSize: '1.08rem', maxWidth: 520, marginBottom: '2rem' }}>{t('cta.subtitle')}</p>
              <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap' }}>
                <Link href="/shop" className="btn btn-gold btn-lg">{t('hero.orderNow')} <ArrowRight size={18} /></Link>
                <a href="https://wa.me/919553433330" target="_blank" rel="noopener noreferrer" className="btn btn-light btn-lg">{t('cta.whatsapp')}</a>
              </div>
            </div>
            <div className="contact-card">
              <p style={{ fontSize: '0.74rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--gold-light)', marginBottom: '0.6rem' }}>{t('contact.title')}</p>
              <p style={{ marginBottom: '1.25rem' }}>{t('contact.subtitle')}</p>
              <a href="tel:+919553433330" className="contact-phone">
                <span className="ic"><Phone size={20} /></span>
                +91 95534 33330
              </a>
              <p style={{ fontSize: '0.85rem', marginBottom: '0.8rem' }}>{t('contact.follow')}</p>
              <div className="socials">
                <a className="social" href="https://www.instagram.com/godavaripickles_?igsh=YmdocnlsZ3V4YzAy" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>
                </a>
                <a className="social" href="https://www.facebook.com/share/1AnrSFb9w8/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"><path fill="currentColor" fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" /></svg>
                </a>
                <a className="social" href="https://wa.me/919553433330" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" /><path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.549 4.12 1.51 5.855L0 24l6.335-1.48A11.955 11.955 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.65-.511-5.17-1.402l-.37-.22-3.763.879.937-3.66-.242-.383C2.535 15.59 2 13.857 2 12 2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" /></svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </ScrollStage>

      <Footer />
    </main>
  );
}
