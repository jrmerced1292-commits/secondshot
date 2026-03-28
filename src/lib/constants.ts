export const APP_NAME = 'SecondShot';
export const POSTING_FEE_CENTS = 3000; // $30
export const PLATFORM_FEE_PERCENT = 10;
export const MAX_PHOTOS = 10;
export const MAX_VIDEOS = 4;
export const DISPUTE_WINDOW_HOURS = 24;
export const MAX_STRIKES = 3;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];
export const MAX_FILE_SIZE_MB = 50;

export const JOB_CATEGORIES = [
  { value: 'wedding', label: 'Wedding' },
  { value: 'event', label: 'Event' },
  { value: 'portrait', label: 'Portrait' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'real_estate', label: 'Real Estate' },
  { value: 'sports', label: 'Sports' },
  { value: 'concert', label: 'Concert' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'other', label: 'Other' },
] as const;

export const SPECIALTIES = [
  { value: 'photo', label: 'Photography' },
  { value: 'video', label: 'Videography' },
  { value: 'both', label: 'Photo & Video' },
] as const;
