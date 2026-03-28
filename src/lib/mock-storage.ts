'use client';

export async function uploadFile(file: File): Promise<string> {
  // Simulate upload delay
  await new Promise((resolve) => setTimeout(resolve, 800));
  return URL.createObjectURL(file);
}

export function revokeFileUrl(url: string): void {
  try {
    URL.revokeObjectURL(url);
  } catch {
    // ignore
  }
}
