import type { Theme } from '../types'

// ============================================================================
// Complexity Color Mapping
// ============================================================================

export interface ComplexityThresholds {
  low: number
  medium: number
  high: number
  critical: number
}

export const DEFAULT_THRESHOLDS: ComplexityThresholds = {
  low: 5,
  medium: 10,
  high: 20,
  critical: 30,
}

export function getComplexityColor(
  complexity: number,
  theme: Theme,
  thresholds: ComplexityThresholds = DEFAULT_THRESHOLDS
): string {
  if (theme === 'dark') {
    if (complexity <= thresholds.low) return '#00ff88' // Green
    if (complexity <= thresholds.medium) return '#ffaa00' // Yellow
    if (complexity <= thresholds.high) return '#ff6600' // Orange
    return '#ff3366' // Red
  } else {
    if (complexity <= thresholds.low) return '#00cc66' // Green
    if (complexity <= thresholds.medium) return '#ff9900' // Yellow
    if (complexity <= thresholds.high) return '#ff5500' // Orange
    return '#ff3333' // Red
  }
}

export function getComplexityGradient(
  complexity: number,
  theme: Theme,
  thresholds: ComplexityThresholds = DEFAULT_THRESHOLDS
): string {
  const normalized = Math.min(complexity / thresholds.critical, 1)

  if (theme === 'dark') {
    // Cool blue → warm red gradient
    const r = Math.floor(normalized * 255)
    const g = Math.floor((1 - normalized) * 255)
    const b = Math.floor((1 - normalized) * 200)
    return `rgb(${r}, ${g}, ${b})`
  } else {
    // Pastel gradient for light theme
    const r = Math.floor(100 + normalized * 155)
    const g = Math.floor(200 - normalized * 150)
    const b = Math.floor(255 - normalized * 200)
    return `rgb(${r}, ${g}, ${b})`
  }
}

// ============================================================================
// Change Frequency Color Mapping
// ============================================================================

export function getChangeFrequencyColor(
  changeCount: number,
  maxChanges: number,
  theme: Theme
): string {
  const normalized = Math.min(changeCount / maxChanges, 1)

  if (theme === 'dark') {
    // Dark purple → bright cyan
    const r = Math.floor(100 + normalized * 100)
    const g = Math.floor(normalized * 255)
    const b = Math.floor(200 + normalized * 55)
    return `rgb(${r}, ${g}, ${b})`
  } else {
    // Light blue → dark blue
    const r = Math.floor(150 - normalized * 100)
    const g = Math.floor(200 - normalized * 100)
    const b = Math.floor(255)
    return `rgb(${r}, ${g}, ${b})`
  }
}

// ============================================================================
// Node Border Glow (for recently modified files)
// ============================================================================

export function getRecencyGlow(
  lastModifiedDays: number,
  theme: Theme
): { borderColor: string; boxShadow: string } {
  // Fade out over 30 days
  const intensity = Math.max(0, 1 - lastModifiedDays / 30)

  if (intensity < 0.1) {
    return { borderColor: 'transparent', boxShadow: 'none' }
  }

  if (theme === 'dark') {
    const color = '#00ffff' // Cyan
    return {
      borderColor: color,
      boxShadow: `0 0 ${10 * intensity}px ${color}, 0 0 ${20 * intensity}px ${color}`,
    }
  } else {
    const color = '#0066ff' // Blue
    return {
      borderColor: color,
      boxShadow: `0 0 ${8 * intensity}px ${color}`,
    }
  }
}

// ============================================================================
// Edge Color and Styling
// ============================================================================

export function getEdgeColor(type: string, theme: Theme): string {
  if (theme === 'dark') {
    switch (type) {
      case 'import':
        return '#00ffff' // Cyan
      case 'call':
        return '#ff00ff' // Magenta
      case 'extends':
        return '#00ff88' // Green
      case 'implements':
        return '#ffaa00' // Yellow
      default:
        return '#666666' // Gray
    }
  } else {
    switch (type) {
      case 'import':
        return '#0066ff' // Blue
      case 'call':
        return '#9933ff' // Purple
      case 'extends':
        return '#00cc66' // Green
      case 'implements':
        return '#ff9900' // Orange
      default:
        return '#999999' // Gray
    }
  }
}

export function getEdgeWidth(strength?: number): number {
  if (!strength) return 2
  return Math.max(1, Math.min(5, strength))
}

// ============================================================================
// Node Type Colors
// ============================================================================

export function getNodeTypeColor(type: string, theme: Theme): string {
  if (theme === 'dark') {
    switch (type) {
      case 'file':
        return '#1a1a1a'
      case 'directory':
        return '#252525'
      case 'function':
        return '#1f1f1f'
      case 'module':
        return '#2a2a2a'
      case 'architecture':
        return '#303030'
      default:
        return '#1a1a1a'
    }
  } else {
    switch (type) {
      case 'file':
        return '#f8f8f8'
      case 'directory':
        return '#f0f0f0'
      case 'function':
        return '#fafafa'
      case 'module':
        return '#eeeeee'
      case 'architecture':
        return '#e8e8e8'
      default:
        return '#f8f8f8'
    }
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

export function getDaysAgo(dateString: string): number {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  return Math.floor(diffMs / (1000 * 60 * 60 * 24))
}

export function interpolateColor(
  color1: string,
  color2: string,
  factor: number
): string {
  const c1 = parseColor(color1)
  const c2 = parseColor(color2)

  const r = Math.round(c1.r + factor * (c2.r - c1.r))
  const g = Math.round(c1.g + factor * (c2.g - c1.g))
  const b = Math.round(c1.b + factor * (c2.b - c1.b))

  return `rgb(${r}, ${g}, ${b})`
}

function parseColor(color: string): { r: number; g: number; b: number } {
  // Handle hex colors
  if (color.startsWith('#')) {
    const hex = color.slice(1)
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    }
  }

  // Handle rgb/rgba colors
  const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (match) {
    return {
      r: parseInt(match[1]),
      g: parseInt(match[2]),
      b: parseInt(match[3]),
    }
  }

  // Default to black
  return { r: 0, g: 0, b: 0 }
}
