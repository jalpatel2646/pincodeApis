import React, { useEffect, useRef, useState } from 'react';

function useCountUp(target, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!target) return;
    let start = 0;
    const step = Math.ceil(target / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

export default function StatCard({ label, value, icon, color, subtitle, delay = 0 }) {
  const count = useCountUp(value);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const colorMap = {
    indigo: {
      bg: 'rgba(99, 102, 241, 0.1)',
      border: 'rgba(99, 102, 241, 0.25)',
      glow: '0 4px 20px rgba(99, 102, 241, 0.2)',
      icon: 'rgba(99, 102, 241, 0.15)',
      iconColor: '#818cf8',
      gradient: 'linear-gradient(135deg, #6366f1, #818cf8)',
    },
    cyan: {
      bg: 'rgba(6, 182, 212, 0.08)',
      border: 'rgba(6, 182, 212, 0.25)',
      glow: '0 4px 20px rgba(6, 182, 212, 0.2)',
      icon: 'rgba(6, 182, 212, 0.15)',
      iconColor: '#06b6d4',
      gradient: 'linear-gradient(135deg, #0891b2, #06b6d4)',
    },
    green: {
      bg: 'rgba(16, 185, 129, 0.08)',
      border: 'rgba(16, 185, 129, 0.25)',
      glow: '0 4px 20px rgba(16, 185, 129, 0.2)',
      icon: 'rgba(16, 185, 129, 0.15)',
      iconColor: '#10b981',
      gradient: 'linear-gradient(135deg, #059669, #10b981)',
    },
    amber: {
      bg: 'rgba(245, 158, 11, 0.08)',
      border: 'rgba(245, 158, 11, 0.25)',
      glow: '0 4px 20px rgba(245, 158, 11, 0.2)',
      icon: 'rgba(245, 158, 11, 0.15)',
      iconColor: '#f59e0b',
      gradient: 'linear-gradient(135deg, #d97706, #f59e0b)',
    },
  };

  const c = colorMap[color] || colorMap.indigo;

  return (
    <div
      ref={ref}
      style={{
        background: c.bg,
        border: `1px solid ${c.border}`,
        borderRadius: 16,
        padding: '24px',
        transition: 'all 0.3s ease',
        boxShadow: c.glow,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms, box-shadow 0.3s ease`,
        cursor: 'default',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = c.glow.replace('0.2', '0.4');
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = c.glow;
      }}
    >
      {/* Background decorative glow */}
      <div style={{
        position: 'absolute',
        top: -20,
        right: -20,
        width: 80,
        height: 80,
        borderRadius: '50%',
        background: c.gradient,
        opacity: 0.08,
        filter: 'blur(20px)',
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{
            fontSize: 13,
            fontWeight: 500,
            color: 'var(--text-secondary)',
            marginBottom: 8,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
          }}>
            {label}
          </p>
          <p style={{
            fontSize: 38,
            fontWeight: 800,
            fontFamily: "'Space Grotesk', sans-serif",
            color: c.iconColor,
            lineHeight: 1,
            marginBottom: 4,
          }}>
            {count.toLocaleString()}
          </p>
          {subtitle && (
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6 }}>
              {subtitle}
            </p>
          )}
        </div>
        <div style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          background: c.icon,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 22,
          flexShrink: 0,
        }}>
          {icon}
        </div>
      </div>

      {/* Bottom accent bar */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 3,
        background: c.gradient,
        opacity: 0.6,
      }} />
    </div>
  );
}
