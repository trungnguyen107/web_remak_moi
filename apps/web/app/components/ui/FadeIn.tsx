'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

type Direction = 'up' | 'down' | 'left' | 'right' | 'scale' | 'none';

interface Props {
  children: ReactNode;
  delay?: number;
  duration?: number;
  direction?: Direction;
  className?: string;
  /** spring overshoot — gives the "nhảy nhảy" feel */
  bounce?: boolean;
  threshold?: number;
}

export default function FadeIn({
  children,
  delay = 0,
  duration = 700,
  direction = 'up',
  className = '',
  bounce = true,
  threshold = 0.12,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } },
      { threshold, rootMargin: '0px 0px -30px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  // Spring-like overshoot for the "bounce" feel
  const spring = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
  const smooth = 'cubic-bezier(0.16, 1, 0.3, 1)';
  const easing = bounce ? spring : smooth;

  const OFFSET = '34px';
  const hidden: Record<Direction, string> = {
    up:    `translateY(${OFFSET})`,
    down:  `translateY(-${OFFSET})`,
    left:  `translateX(-${OFFSET})`,
    right: `translateX(${OFFSET})`,
    scale: 'scale(0.90)',
    none:  'none',
  };

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity:    visible ? 1 : 0,
        transform:  visible ? 'none' : hidden[direction],
        transition: `opacity ${duration}ms ${easing} ${delay}ms, transform ${duration}ms ${easing} ${delay}ms`,
        willChange: 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
}
