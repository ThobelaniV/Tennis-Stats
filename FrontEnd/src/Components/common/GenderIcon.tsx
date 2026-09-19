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
    <img
      src={sex === "Female" ? "/female.png" : "/male.png"}
      alt={sex}
      title={sex}
      width={size}
      height={size}
      className={className}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        objectFit: "contain",
        opacity: 0.7,
      }}
    />
  );
}
