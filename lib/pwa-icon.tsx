type PwaIconProps = {
  size: number;
};

export function PwaIcon({ size }: PwaIconProps) {
  const outerRadius = Math.max(26, Math.floor(size * 0.22));
  const innerRadius = Math.max(20, Math.floor(size * 0.18));

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(160deg, #0f3d2f 0%, #1a7253 100%)",
        borderRadius: outerRadius,
      }}
    >
      <div
        style={{
          width: "66%",
          height: "66%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#fff7eb",
          borderRadius: innerRadius,
          color: "#0f3d2f",
          fontSize: Math.floor(size * 0.38),
          fontWeight: 800,
          letterSpacing: -2,
          boxShadow: `0 0 ${Math.floor(size * 0.08)}px rgba(255,255,255,0.18)`,
        }}
      >
        $
      </div>
    </div>
  );
}
