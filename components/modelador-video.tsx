'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

const scenes = ['/videos/ecena_1.mp4', '/videos/ecena_2.mp4', '/videos/ecena_3.mp4', '/videos/ecena_4.mp4'];

export function ModeladorVideo({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setPaused(motion.matches);
    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => motion.removeEventListener('change', syncMotion);
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let visible = false;
    const syncPlayback = () => {
      if (visible && !paused && !document.hidden) video.play().catch(() => {});
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }, { threshold: 0.2 });
    observer.observe(video);
    document.addEventListener('visibilitychange', syncPlayback);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      video.pause();
    };
  }, [paused, active]);

  function selectScene(index: number) {
    setFailed(false);
    setActive(index);
  }

  return <div className="modelador-player">
    <div className="modelador-screen">
      <video key={active} ref={ref} src={scenes[active]} muted playsInline preload="metadata" poster="/images/modelador-preview.jpg"
        aria-hidden="true"
        onEnded={() => selectScene((active + 1) % scenes.length)}
        onError={() => setFailed(true)} />
    </div>
    <div className="modelador-video-content">{children}</div>
    {failed && <div className="modelador-wrap"><p className="modelador-video-error" role="status">Não foi possível carregar o vídeo de fundo. Você pode conhecer a ferramenta pelo botão acima.</p></div>}
  </div>;
}
