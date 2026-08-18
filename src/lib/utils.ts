import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind CSS classes with clsx + tailwind-merge.
 * Handles conditional classes and deduplication.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format CO₂e value with appropriate unit.
 * @param kg - Value in kilograms of CO₂e
 * @returns Formatted string like "2.84 tCO₂e" or "284 kgCO₂e"
 */
export function formatCO2(kg: number): { value: string; unit: string } {
  if (kg >= 1000) {
    return { value: (kg / 1000).toFixed(2), unit: 'tCO₂e' };
  }
  if (kg >= 1) {
    return { value: kg.toFixed(1), unit: 'kgCO₂e' };
  }
  return { value: (kg * 1000).toFixed(0), unit: 'gCO₂e' };
}

/**
 * Format a percentage with sign indicator.
 */
export function formatTrend(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '' : '';
  return `${sign}${value.toFixed(1)}%`;
}

/**
 * Format a number with commas for display.
 */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}

/**
 * Get a greeting based on time of day.
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Generate a simple unique ID for mock data.
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * Clamp a number between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
