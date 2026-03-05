/** Merge class names (simple cn utility) */
export function cn(...classes: (string | false | null | undefined)[]): string {
    return classes.filter(Boolean).join(' ');
}

/** Clamp a value between min and max */
export function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

/** Linear interpolation */
export function lerp(a: number, b: number, t: number): number {
    return a + (b - a) * t;
}

/** Inverse lerp: returns 0–1 position of value within [a, b] */
export function inverseLerp(a: number, b: number, value: number): number {
    if (a === b) return 0;
    return (value - a) / (b - a);
}

/** Map a value from one range to another */
export function mapRange(
    value: number,
    inMin: number,
    inMax: number,
    outMin: number,
    outMax: number
): number {
    return lerp(outMin, outMax, inverseLerp(inMin, inMax, value));
}

/** Format a number for display */
export function formatValue(value: number, unit: string): string {
    if (unit === 'Hz') {
        return value >= 1000
            ? `${(value / 1000).toFixed(1)}k`
            : `${Math.round(value)}`;
    }
    if (unit === 's') {
        return value >= 1
            ? `${value.toFixed(1)}`
            : `${Math.round(value * 1000)}ms`;
    }
    if (unit === 'ct') {
        return `${value > 0 ? '+' : ''}${Math.round(value)}`;
    }
    if (unit === 'Q') {
        return value.toFixed(1);
    }
    // Unitless (gain, sustain)
    return value.toFixed(2);
}
