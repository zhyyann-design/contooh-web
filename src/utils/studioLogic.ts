/**
 * Pure utilities for statistics formatting, count-up interpolation, and collection filtering.
 */

export interface StatDisplayItem {
  id: string;
  label: string;
  labelId: string;
  value: number | null;
  suffix?: string;
  placeholderDisplay: string;
  note?: string;
}

/**
 * Formats a statistic value cleanly.
 * When `value` is null (not yet configured), strictly returns the honest placeholder ("—").
 * When a real numeric value is provided, interpolates by `progress` in [0, 1] and formats with locale separators.
 */
export function formatStatValue(
  item: Pick<StatDisplayItem, 'value' | 'suffix' | 'placeholderDisplay'>,
  progress: number = 1,
): string {
  if (item.value === null || !Number.isFinite(item.value)) {
    return item.placeholderDisplay;
  }

  const clamped = Math.max(0, Math.min(1, progress));
  // Ease-out cubic curve for restrained editorial count-up
  const eased = 1 - Math.pow(1 - clamped, 3);
  const current = Math.round(item.value * eased);
  const formatted = current.toLocaleString('id-ID');
  return `${formatted}${item.suffix ?? ''}`;
}

/**
 * Filters collection items by category id. 'all' returns all items.
 */
export function filterByCategory<T extends { categoryId: string }>(
  items: readonly T[],
  activeCategory: string,
): T[] {
  if (!activeCategory || activeCategory === 'all') {
    return [...items];
  }
  return items.filter((item) => item.categoryId === activeCategory);
}
