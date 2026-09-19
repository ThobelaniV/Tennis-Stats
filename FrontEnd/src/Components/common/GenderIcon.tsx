type GenderIconProps = {
  sex?: string | null;
  // Icon size in px.
  size?: number;
  className?: string;
};

// Female / male symbol for a player's sex. Renders nothing for "Other" or an
// unset value.
export function GenderIcon({
  sex,
  size = 16,
  className,
}: GenderIconProps) {
  if (sex !== "Female" && sex !== "Male") {
    return null;
  }

  return (
    <span
      role="img"
      aria-label={sex}
      title={sex}
      className={className}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        fontSize: size,
        lineHeight: 1,
        opacity: 0.7,
      }}
    >
      {sex === "Female" ? "♀" : "♂"}
    </span>
  );
}
