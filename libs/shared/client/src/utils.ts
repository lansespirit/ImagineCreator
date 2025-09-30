// Utility functions for client-side operations

export function formatImageSize(size: string): string {
  const dimensions = size.split('x');
  if (dimensions.length !== 2) return size;
  return `${dimensions[0]} × ${dimensions[1]}`;
}

export function getImageAspectRatio(size: string): number {
  const [width, height] = size.split('x').map(Number);
  return width / height;
}

export function truncatePrompt(prompt: string, maxLength: number = 100): string {
  if (prompt.length <= maxLength) return prompt;
  return prompt.substring(0, maxLength - 3) + '...';
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getErrorMessage(error: any): string {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  if (error?.error) return error.error;
  return 'An unexpected error occurred';
}