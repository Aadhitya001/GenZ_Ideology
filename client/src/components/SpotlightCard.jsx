import React, { useRef, useState } from 'react';

export default function SpotlightCard({
  children,
  className = '',
  as: Tag = 'div',
  floatVariant = 'a', // 'a' | 'b' | 'none'
  ...props
}) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState('');

  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);

    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    const rotY = (px * 6).toFixed(2);
    const rotX = (-py * 6).toFixed(2);
    setTilt(`perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`);
  };

  const handleMouseLeave = () => {
    setTilt('');
  };

  const floatClass =
    floatVariant === 'b' ? 'floating-card-b' : floatVariant === 'a' ? 'floating-card-a' : '';

  return (
    <Tag
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={tilt ? { transform: tilt } : undefined}
      className={`spotlight-surface ${floatClass} ${className}`}
      {...props}
    >
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </Tag>
  );
}
