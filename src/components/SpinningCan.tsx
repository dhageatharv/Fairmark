import React, { useRef, useEffect, useState } from 'react';

const FRAME_INDICES = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140];

export const SpinningCan: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const frameOnDragStart = useRef(0);

  // Preload frame images
  useEffect(() => {
    const loadedImages: HTMLImageElement[] = [];
    let loadedCount = 0;

    FRAME_INDICES.forEach((idx, i) => {
      const img = new Image();
      img.src = `/assets/can_frames/frame_${idx}.webp`;
      img.onload = () => {
        loadedCount++;
        if (loadedCount === 1) {
          // Draw first available frame immediately
          drawFrame(img);
        }
      };
      loadedImages[i] = img;
    });

    setImages(loadedImages);
  }, []);

  const drawFrame = (img: HTMLImageElement) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Calculate aspect ratio preserve fit
    const hRatio = canvas.width / img.width;
    const vRatio = canvas.height / img.height;
    const ratio = Math.min(hRatio, vRatio);
    const centerShiftX = (canvas.width - img.width * ratio) / 2;
    const centerShiftY = (canvas.height - img.height * ratio) / 2;

    ctx.drawImage(
      img,
      0,
      0,
      img.width,
      img.height,
      centerShiftX,
      centerShiftY,
      img.width * ratio,
      img.height * ratio
    );
  };

  // Redraw when currentFrame changes
  useEffect(() => {
    if (images.length > 0 && images[currentFrame] && images[currentFrame].complete) {
      drawFrame(images[currentFrame]);
    }
  }, [currentFrame, images]);

  // Scroll scrubbing rotation
  useEffect(() => {
    const handleScroll = () => {
      if (isDragging) return;
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // When section is in view
      if (rect.top <= windowHeight && rect.bottom >= 0) {
        const progress = Math.max(0, Math.min(1, (windowHeight - rect.top) / (windowHeight + rect.height)));
        const frameIndex = Math.floor(progress * (FRAME_INDICES.length - 1));
        setCurrentFrame(frameIndex);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isDragging]);

  // Mouse / Touch drag to spin
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartX.current = e.clientX;
    frameOnDragStart.current = currentFrame;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStartX.current;
    const frameDelta = Math.floor(deltaX / 12);
    const total = FRAME_INDICES.length;
    const nextFrame = (((frameOnDragStart.current + frameDelta) % total) + total) % total;
    setCurrentFrame(nextFrame);
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!e.touches[0]) return;
    setIsDragging(true);
    dragStartX.current = e.touches[0].clientX;
    frameOnDragStart.current = currentFrame;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || !e.touches[0]) return;
    const deltaX = e.touches[0].clientX - dragStartX.current;
    const frameDelta = Math.floor(deltaX / 10);
    const total = FRAME_INDICES.length;
    const nextFrame = (((frameOnDragStart.current + frameDelta) % total) + total) % total;
    setCurrentFrame(nextFrame);
  };

  const handleTouchEnd = () => setIsDragging(false);

  return (
    <section
      ref={sectionRef}
      className="vibe-spin"
      style={{
        backgroundColor: '#FFF1E7',
        color: '#1F0229',
        paddingTop: 'clamp(80px, 12vw, 150px)',
        paddingBottom: 'clamp(80px, 12vw, 150px)',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '680px'
      }}
    >
      {/* Massive Vintage Watermark Typography: Vibe Vibe */}
      <p
        className="vibe-spin__text"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          margin: 0,
          fontFamily: "var(--vibe-font-display, 'VC Henrietta', serif)",
          fontSize: 'clamp(7rem, 24vw, 22rem)',
          fontWeight: 600,
          color: 'rgba(31, 2, 41, 0.04)',
          letterSpacing: '-0.04em',
          lineHeight: 0.8,
          whiteSpace: 'nowrap',
          userSelect: 'none',
          pointerEvents: 'none',
          zIndex: 1
        }}
      >
        Vibe Vibe
      </p>

      {/* Interactive 360 Can Container */}
      <div
        className="vibe-spin__inner"
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          cursor: isDragging ? 'grabbing' : 'grab'
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <canvas
          ref={canvasRef}
          width={900}
          height={1600}
          className="vibe-spin__can"
          style={{
            width: 'clamp(280px, 45vw, 420px)',
            height: 'auto',
            display: 'block',
            filter: 'drop-shadow(0 20px 30px rgba(31, 2, 41, 0.15))',
            transition: isDragging ? 'none' : 'transform 0.1s ease'
          }}
        />

        {/* Interactive Helper Indicator */}
        <div
          style={{
            marginTop: '20px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: 'var(--vibe-font-mono, monospace)',
            fontSize: '12px',
            color: 'rgba(31, 2, 41, 0.6)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            padding: '6px 14px',
            borderRadius: '999px',
            border: '1px solid rgba(31, 2, 41, 0.15)',
            backgroundColor: 'rgba(255, 255, 255, 0.4)'
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
            <path d="M16 21h5v-5" />
          </svg>
          <span>Drag or scroll to rotate 360°</span>
        </div>
      </div>
    </section>
  );
};
