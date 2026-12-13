import React, { useRef } from 'react';

export default function SpotlightCard({ children, className = '', as: Tag = 'div', ...props }) {
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <Tag ref={ref} onMouseMove={handleMouseMove} className={`spotlight-surface ${className}`} {...props}>
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </Tag>
  );
}
