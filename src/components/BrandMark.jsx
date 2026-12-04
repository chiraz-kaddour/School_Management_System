export default function BrandMark({ size = 34, label = "Wahiba Help Academy" }) {
  return (
    <img
      src="/logo.png"
      alt={label}
      style={{ width: size, height: size, borderRadius: size * 0.23 }}
      className="shrink-0 object-cover shadow-sm"
    />
  );
}
