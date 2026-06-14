import React from 'react';

interface VelvetTextureProps {
  variant?: 'default' | 'lobby';
}

const VelvetTexture: React.FC<VelvetTextureProps> = ({ variant = 'default' }) => {
  return (
    <>
      <div className={`${variant === 'lobby' ? 'velvet-texture--lobby' : 'velvet-texture'}`} />
      {variant === 'lobby' && (
        <>
          <div
            className="fixed top-[12%] left-[5%] w-[55%] h-[3px] rounded-sm bg-dusty-rose animate-neon-flicker pointer-events-none z-0"
            style={{ transform: 'rotate(-1deg)', boxShadow: '0 0 30px rgba(212,132,154,0.3), 0 0 60px rgba(212,132,154,0.1)' }}
          />
          <div
            className="fixed top-[22%] right-[8%] w-[40%] h-[3px] rounded-sm bg-electric-grape animate-neon-flicker-slow pointer-events-none z-0"
            style={{ transform: 'rotate(0.5deg)', boxShadow: '0 0 30px rgba(155,107,255,0.3), 0 0 60px rgba(155,107,255,0.1)' }}
          />
          <div
            className="fixed top-[35%] left-[30%] w-[25%] h-[2px] rounded-sm bg-mint/40 animate-neon-flicker-subtle pointer-events-none z-0"
            style={{ boxShadow: '0 0 20px rgba(125,211,192,0.2)' }}
          />
        </>
      )}
    </>
  );
};

export default React.memo(VelvetTexture);
