'use client';

import { useCallback, useState, useRef } from 'react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  accept: string;
  maxFiles?: number;
  currentCount?: number;
  onFiles: (files: File[]) => void;
  label?: string;
  hint?: string;
  className?: string;
}

export function FileUpload({ accept, maxFiles = 10, currentCount = 0, onFiles, label, hint, className }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const remaining = maxFiles - currentCount;

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const files = Array.from(fileList).slice(0, remaining);
      if (files.length > 0) onFiles(files);
    },
    [onFiles, remaining]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  return (
    <div className={cn('space-y-1.5', className)}>
      {label && <p className="text-sm font-medium text-foreground">{label}</p>}
      <div
        className={cn(
          'flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors cursor-pointer',
          isDragging ? 'border-primary bg-primary/5' : 'border-border hover:border-muted-foreground',
          remaining <= 0 && 'opacity-50 pointer-events-none'
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <svg className="h-8 w-8 text-muted-foreground mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0l-4 4m4-4l4 4M4 20h16" />
        </svg>
        <p className="text-sm text-muted-foreground">
          {isDragging ? 'Drop files here' : 'Drag & drop or click to upload'}
        </p>
        {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
        <p className="text-xs text-muted-foreground mt-1">
          {remaining} of {maxFiles} slots remaining
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={remaining > 1}
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    </div>
  );
}
