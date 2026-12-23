export function StitchDivider({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <hr
      aria-hidden="true"
      className={`${tone === "dark" ? "stitch-divider-dark" : "stitch-divider"} ${className}`}
    />
  );
}
