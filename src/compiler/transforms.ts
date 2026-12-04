function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected token object");
  return value as Record<string, unknown>;
}
const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

export function toCssValue(type: string, value: unknown): string {
  switch (type) {
    case "color": {
      const { colorSpace, components, alpha = 1 } = record(value);
      if (colorSpace !== "oklch" || !Array.isArray(components) || components.length !== 3 || !components.every(finite) || !finite(alpha)) throw new Error("Invalid OKLCH color");
      const [l, c, h] = components as number[];
      if (l < 0 || l > 1 || c < 0 || alpha < 0 || alpha > 1) throw new Error("Invalid OKLCH components");
      return `oklch(${l} ${c} ${h} / ${alpha})`;
    }
    case "dimension": {
      const { value: size, unit } = record(value);
      if (!finite(size) || (unit !== "px" && unit !== "rem")) throw new Error("Invalid dimension");
      return `${size}${unit}`;
    }
    case "fontFamily": {
      const fonts: unknown[] = Array.isArray(value) ? value : [value];
      if (!fonts.length) throw new Error("Invalid font family");
      return fonts.map(font => {
        if (typeof font !== "string" || !/^[a-zA-Z0-9_-]+(?: [a-zA-Z0-9_-]+)*$/.test(font)) throw new Error("Invalid font family");
        return /^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(font) ? font : JSON.stringify(font);
      }).join(", ");
    }
    case "number":
      if (!finite(value)) throw new Error("Invalid number token");
      return String(value);
    default:
      throw new Error(`Unsupported token type: ${type}`);
  }
}
