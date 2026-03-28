'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: 'sm' | 'md' | 'lg';
  readonly?: boolean;
  showValue?: boolean;
}

const sizeMap = { sm: 16, md: 20, lg: 24 };

export function StarRating({ value, onChange, size = 'md', readonly = false, showValue = false }: StarRatingProps) {
  const [hovered, setHovered] = useState(0);
  const s = sizeMap[size];
  const display = hovered || value;

  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          className={cn(
            'transition-colors cursor-pointer',
            readonly && 'cursor-default',
            !readonly && 'hover:scale-110 transition-transform'
          )}
          onClick={() => onChange?.(star)}
          onMouseEnter={() => !readonly && setHovered(star)}
          onMouseLeave={() => !readonly && setHovered(0)}
        >
          <svg width={s} height={s} viewBox="0 0 24 24" fill={star <= display ? '#0a0a0a' : 'none'} stroke="#0a0a0a" strokeWidth="1.5">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </button>
      ))}
      {showValue && value > 0 && (
        <span className="ml-1.5 text-sm font-medium text-foreground">{value.toFixed(1)}</span>
      )}
    </div>
  );
}
