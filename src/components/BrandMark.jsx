export default function BrandMark({ size = 34, label = "Wahiba Help Academy" }) {
  return (
    <img src={`${import.meta.env.BASE_URL}logo.png`} alt={label}
      style={{ width: size, height: size, borderRadius: size * 0.23 }} className="shrink-0 object-cover shadow-sm" />
  );
}
