import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export default function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [clicked, setClicked] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(true);

  // Position of cursor
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  // Smooth springs for outer trailing ring
  const ringConfig = { damping: 30, stiffness: 180, mass: 0.6 };
  const cursorXSpring = useSpring(cursorX, ringConfig);
  const cursorYSpring = useSpring(cursorY, ringConfig);

  // Instant or near-instant spring for central dot
  const dotConfig = { damping: 40, stiffness: 400, mass: 0.1 };
  const dotXSpring = useSpring(cursorX, dotConfig);
  const dotYSpring = useSpring(cursorY, dotConfig);

  useEffect(() => {
    const checkDevice = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);

    if (isMobile) return;

    const moveCursor = (e: MouseEvent) => {
      // Offset by radius (ring is w-8 h-8 so r=16. dot is offset accordingly)
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!visible) setVisible(true);
    };

    const handleMouseDown = () => setClicked(true);
    const handleMouseUp = () => setClicked(false);
    const handleMouseLeave = () => setVisible(false);

    // Detect if hovering over clickable elements to grow/animate the cursor
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'BUTTON' ||
          target.tagName === 'A' ||
          target.closest('button') ||
          target.closest('a') ||
          target.classList.contains('cursor-pointer'))
      ) {
        setHovered(true);
      } else {
        setHovered(false);
      }
    };

    window.addEventListener('mousemove', moveCursor);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('resize', checkDevice);
      window.removeEventListener('mousemove', moveCursor);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [cursorX, cursorY, visible, isMobile]);

  if (isMobile || !visible) return null;

  return (
    <>
      {/* 1. Classy outer ring tracker */}
      <motion.div
        id="custom-cursor-ring"
        className="fixed top-0 left-0 w-8 h-8 border-2 rounded-full pointer-events-none z-[999999] hidden md:block"
        style={{
          x: cursorXSpring,
          y: cursorYSpring,
          translateX: '-50%',
          translateY: '-50%',
          borderColor: hovered ? '#BC9060' : '#2A323A',
          scale: clicked ? 0.75 : hovered ? 1.5 : 1,
          backgroundColor: clicked 
            ? 'rgba(188, 144, 96, 0.15)' 
            : hovered 
            ? 'rgba(42, 50, 58, 0.05)' 
            : 'transparent',
        }}
      />

      {/* 2. Distinct central focal pinpoint dot */}
      <motion.div
        id="custom-cursor-dot"
        className="fixed top-0 left-0 w-2 h-2 rounded-full pointer-events-none z-[999999] hidden md:block"
        style={{
          x: dotXSpring,
          y: dotYSpring,
          translateX: '-50%',
          translateY: '-50%',
          backgroundColor: hovered ? '#2A323A' : '#BC9060',
          scale: hovered ? 0.6 : 1,
        }}
      />
    </>
  );
}

