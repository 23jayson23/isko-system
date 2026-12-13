export default function Loading() {
  return (
    <div className="shell space-y-4 py-10" role="status">
      <span className="sr-only">Loading</span>
      <div className="skeleton h-10 w-64" />
      <div className="skeleton h-40" />
      <div className="skeleton h-64" />
    </div>
  );
}
