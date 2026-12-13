'use client';

import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
  useMotionValue,
  useMotionTemplate,
  MotionValue,
} from 'framer-motion';
import { useEffect, useRef, useState, ReactNode, CSSProperties } from 'react';

const SMOOTH = { stiffness: 110, damping: 26, mass: 0.5 };

/** True only on devices with a fine pointer that can hover (desktop). */
export function useCanHover() {
  const [canHover, setCanHover] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return canHover;
}

/**
 * A section that rises out of depth: it starts tilted back (rotateX) and pushed
 * away on the Z axis, then settles flat as it scrolls into view, and leans away
 * again as it leaves. Height-independent (entry/exit are tracked separately).
 */
export function ScrollStage({
  children,
  className,
  style,
  intensity = 1,
  id,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  intensity?: number;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: enterRaw } = useScroll({ target: ref, offset: ['start end', 'start 0.35'] });
  const { scrollYProgress: leaveRaw } = useScroll({ target: ref, offset: ['end 0.45', 'end start'] });
  const enter = useSpring(enterRaw, SMOOTH);
  const leave = useSpring(leaveRaw, SMOOTH);
  const k = intensity;

  const rotateX = useTransform([enter, leave], ([e, l]: number[]) => (1 - e) * 22 * k - l * 10 * k);
  const z = useTransform([enter, leave], ([e, l]: number[]) => (1 - e) * -220 * k - l * 140 * k);
  const y = useTransform(enter, (e) => (1 - e) * 110 * k);
  const opacity = useTransform([enter, leave], ([e, l]: number[]) => Math.max(0, Math.min(1, 0.15 + e * 0.85 - l * 0.55)));

  return (
    <div ref={ref} id={id} className={`stage-3d ${className ?? ''}`} style={style}>
      <motion.div
        className="stage-3d-inner"
        style={reduce ? undefined : { rotateX, z, y, opacity, transformOrigin: '50% 0%' }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Card that flips up out of depth when it scrolls into view, then tilts toward
 * the cursor in 3D with a soft glare on hover (pointer devices only).
 */
export function TiltCard({
  children,
  className,
  style,
  max = 9,
  index = 0,
  entry = true,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  max?: number;
  index?: number;
  entry?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const canHover = useCanHover();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [max, -max]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-max, max]), { stiffness: 200, damping: 18 });
  const gx = useTransform(mx, [-0.5, 0.5], [0, 100]);
  const gy = useTransform(my, [-0.5, 0.5], [0, 100]);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.55), transparent 55%)`;
  const interactive = !reduce && canHover;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const flip = index % 2 === 0 ? 1 : -1;

  return (
    <motion.div
      className={className}
      style={{ ...style, transformPerspective: 1200 }}
      initial={reduce || !entry ? false : { opacity: 0, rotateX: 32, rotateY: 16 * flip, z: -180, y: 70 }}
      whileInView={{ opacity: 1, rotateX: 0, rotateY: 0, z: 0, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ type: 'spring', stiffness: 80, damping: 17, mass: 0.9, delay: (index % 4) * 0.08 }}
    >
      <motion.div
        ref={ref}
        className="tilt-card"
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={interactive ? { rotateX: rx, rotateY: ry, transformPerspective: 1000 } : undefined}
      >
        {children}
        {interactive && <motion.span className="tilt-glare" style={{ background: glare }} />}
      </motion.div>
    </motion.div>
  );
}

/** Scroll-linked parallax for a child: moves it along Y at a different speed. */
export function useParallax(value: MotionValue<number>, distance: number) {
  return useTransform(value, [0, 1], [-distance, distance]);
}

/** Text/element that rises up with a slight 3D rotation when it enters view. */
export function Rise({
  children,
  delay = 0,
  className,
  style,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      style={{ ...style, transformPerspective: 900 }}
      initial={reduce ? false : { opacity: 0, y: 40, rotateX: 35 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ type: 'spring', stiffness: 90, damping: 18, delay }}
    >
      {children}
    </motion.div>
  );
}
