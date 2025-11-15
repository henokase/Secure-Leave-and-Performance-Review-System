// Utility functions for handling errors

// Type guard to check if an object has a message property
export function hasMessage(obj: unknown): obj is { message: string } {
  return typeof obj === 'object' && obj !== null && 'message' in obj && typeof (obj as any).message === 'string';
}

// Type guard to check if an object has an error property
export function hasError(obj: unknown): obj is { error: string } {
  return typeof obj === 'object' && obj !== null && 'error' in obj && typeof (obj as any).error === 'string';
}

// Extract error message from various error formats
export function getErrorMessage(error: unknown): string {
  if (typeof error === 'string') {
    return error;
  }
  
  if (hasMessage(error)) {
    return error.message;
  }
  
  if (hasError(error)) {
    return error.error;
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unknown error occurred';
}