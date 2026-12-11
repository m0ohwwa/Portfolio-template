function isHexColor(value: string): boolean {
  return /^#[\da-f]{6}$/i.test(value);
}

export function hexToRgba(hex: string, opacityPercent: number): string {
  const safeHex = isHexColor(hex) ? hex : "#0f172a";
  const r = Number.parseInt(safeHex.slice(1, 3), 16);
  const g = Number.parseInt(safeHex.slice(3, 5), 16);
  const b = Number.parseInt(safeHex.slice(5, 7), 16);
  const alpha = Math.max(0, Math.min(100, opacityPercent)) / 100;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
