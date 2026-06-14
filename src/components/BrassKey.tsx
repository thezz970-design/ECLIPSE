import React from 'react';

interface BrassKeyProps {
  roomNumber: string;
  tagColor: string;
  scale?: number;
  rotate?: number;
  className?: string;
  onClick?: () => void;
  interactive?: boolean;
  owned?: boolean;
}

const BrassKey: React.FC<BrassKeyProps> = ({
  roomNumber,
  tagColor,
  scale = 1,
  rotate = 0,
  className = '',
  onClick,
  interactive = true,
  owned = false,
}) => {
  return (
    <div
      className={`relative ${interactive ? 'cursor-pointer' : ''} ${className}`}
      style={{
        transform: `scale(${scale}) rotate(${rotate}deg)`,
        transformStyle: 'preserve-3d',
        filter: owned ? `drop-shadow(0 0 8px ${tagColor}80)` : undefined,
      }}
      onClick={onClick}
    >
      {/* Key Ring */}
      <div
        className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2"
        style={{ borderColor: '#C9A84C' }}
      />
      
      {/* Diamond Tag */}
      <div
        className="w-12 h-12 flex items-center justify-center"
        style={{
          transform: 'rotate(45deg)',
          borderRadius: '4px',
          background: `${tagColor}40`,
          border: `2px solid ${tagColor}99`,
          backdropFilter: 'blur(4px)',
        }}
      >
        <span
          className="font-data text-[10px] text-parchment font-bold"
          style={{ transform: 'rotate(-45deg)' }}
        >
          {roomNumber}
        </span>
      </div>
      
      {/* Key Shaft */}
      <div
        className="absolute top-8 left-1/2 -translate-x-1/2 w-1.5 h-16 brass-metallic"
        style={{ transform: 'translateX(-50%) rotateY(15deg)' }}
      />
      
      {/* Key Bit (Teeth) */}
      <div
        className="absolute top-20 left-1/2 -translate-x-1/2"
        style={{
          width: '12px',
          height: '8px',
          background: 'linear-gradient(135deg, #C9A84C 0%, #E8D090 25%, #C9A84C 50%, #A08030 75%, #C9A84C 100%)',
          clipPath: 'polygon(0 0, 100% 0, 100% 30%, 60% 30%, 60% 60%, 100% 60%, 100% 100%, 0 100%)',
        }}
      />

      {/* Owned indicator */}
      {owned && (
        <div
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full animate-pulse"
          style={{ backgroundColor: tagColor }}
        />
      )}
    </div>
  );
};

export default React.memo(BrassKey);
