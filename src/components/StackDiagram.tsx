import { useId } from "react";

/**
 * A project drawn as a small system: its stack wired around it, the same
 * shape as the agent graph on the home page. Stands in for screenshots on
 * projects that have none. Labels and layout come from the project's own
 * data, so every project gets a different diagram.
 *
 * The edges flow only while the diagram's link is hovered or focused
 * (see .stackd in projects.css); otherwise it sits still.
 */

type StackDiagramProps = {
  name: string;
  technologies: string[];
  className?: string;
  /** Thumbnail size: four technologies at most, larger labels. */
  compact?: boolean;
};

// Full size draws six technologies at 14px labels; compact draws four at a
// size that stays readable when the thumbnail is ~300px wide.
const SIZES = {
  full: { W: 600, H: 300, char: 8.6, pill: 34, pad: 30, max: 6, hubH: 48 },
  compact: { W: 440, H: 250, char: 13, pill: 44, pad: 30, max: 4, hubH: 56 },
};

const StackDiagram = ({ name, technologies, className, compact = false }: StackDiagramProps) => {
  const dots = `stackd-dots-${useId().replace(/:/g, "")}`;
  const { W, H, char, pill: PILL_H, pad, max, hubH } = compact ? SIZES.compact : SIZES.full;
  const pillWidth = (label: string) => Math.max(compact ? 96 : 76, Math.round(label.length * char + pad));
  const stack = technologies.slice(0, max);
  const left = stack.slice(0, Math.ceil(stack.length / 2));
  const right = stack.slice(Math.ceil(stack.length / 2));

  const hub = { x: W / 2, y: H / 2, w: compact ? 22 : Math.min(pillWidth(name) + 24, 230), h: compact ? 22 : hubH };

  const column = (items: string[], side: "l" | "r") =>
    items.map((label, i) => {
      const w = pillWidth(label);
      const gap = H / (items.length + 1);
      const y = Math.round(gap * (i + 1));
      const edge = compact ? 10 : 24;
      const cx = side === "l" ? edge + w / 2 : W - edge - w / 2;
      return { label, w, x: cx, y, side };
    });

  const nodes = [...column(left, "l"), ...column(right, "r")];

  return (
    <svg
      className={`stackd${compact ? " stackd--compact" : ""}${className ? ` ${className}` : ""}`}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${name}, built with ${stack.join(", ")}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <pattern id={dots} width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" className="stackd-dot" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill={`url(#${dots})`} />

      {nodes.map((n) => {
        const from = n.side === "l" ? n.x + n.w / 2 : n.x - n.w / 2;
        const to = n.side === "l" ? hub.x - hub.w / 2 : hub.x + hub.w / 2;
        const mid = (from + to) / 2;
        return (
          <path
            key={`e-${n.label}`}
            className="stackd-edge"
            d={`M ${from} ${n.y} C ${mid} ${n.y}, ${mid} ${hub.y}, ${to} ${hub.y}`}
          />
        );
      })}

      {nodes.map((n) => (
        <g key={n.label} className="stackd-node">
          <rect x={n.x - n.w / 2} y={n.y - PILL_H / 2} width={n.w} height={PILL_H} rx={PILL_H / 2} />
          <text x={n.x} y={n.y + 5}>
            {n.label}
          </text>
        </g>
      ))}

      <g className="stackd-hub">
        <rect x={hub.x - hub.w / 2} y={hub.y - hub.h / 2} width={hub.w} height={hub.h} rx={hub.h / 2} />
        {!compact && (
          <text x={hub.x} y={hub.y + 6}>
            {name}
          </text>
        )}
      </g>
    </svg>
  );
};

export default StackDiagram;
