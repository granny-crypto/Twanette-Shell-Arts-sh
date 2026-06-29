import React, { useEffect, useRef } from 'react';
import { useMediaUrl } from '../utils/dbStorage';

interface LoopingVideoProps {
  src: string;
  className?: string;
  style?: React.CSSProperties;
  autoPlay?: boolean;
  muted?: boolean;
  playsInline?: boolean;
}

export default function LoopingVideo({ src, className, style, autoPlay = true, muted = true, playsInline = true }: LoopingVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const resolvedSrc = useMediaUrl(src);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !resolvedSrc) return;

    // Standard reset
    try {
      video.currentTime = 0;
    } catch (_) {}

    let isVisible = false;
    let isTabActive = !document.hidden;
    let isOverlaid = document.body.classList.contains('admin-panel-open');

    const handlePlayback = () => {
      if (isVisible && isTabActive && !isOverlaid) {
        try {
          video.play().catch(() => {
            // Absorb any browsers autoplay interruption/restrictions
          });
        } catch (_) {}
      } else {
        try {
          video.pause();
        } catch (_) {}
      }
    };

    // 1. Intersection Observer (pause video when off-screen to save CPU/GPU/memory)
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        handlePlayback();
      },
      { threshold: 0.01 }
    );
    observer.observe(video);

    // 2. Class List Mutation Observer (detect when admin modal is active/open to pause background loops)
    const checkOverlay = () => {
      const active = document.body.classList.contains('admin-panel-open');
      if (active !== isOverlaid) {
        isOverlaid = active;
        handlePlayback();
      }
    };

    const mutationObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.attributeName === 'class') {
          checkOverlay();
        }
      }
    });

    try {
      mutationObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    } catch (_) {
      try {
        mutationObserver.observe(document.body, { attributes: true });
      } catch (_) {}
    }

    // 3. Document Visibility (pause video when browser tab is inactive to free decoding memory)
    const handleVisibilityChange = () => {
      isTabActive = !document.hidden;
      handlePlayback();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Trigger initial check
    handlePlayback();

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      try {
        video.pause();
      } catch (_) {}
    };
  }, [resolvedSrc]);

  return (
    <video
      ref={videoRef}
      src={resolvedSrc || undefined}
      className={className}
      style={style}
      muted={muted}
      playsInline={playsInline}
      autoPlay={autoPlay}
      loop={true} // Hardware-accelerated browser-level looping
    />
  );
}
