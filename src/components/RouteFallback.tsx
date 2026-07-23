import "./route-fallback.css";

/**
 * Lightweight route suspense fallback — avoids pulling Carbon into the entry chunk.
 */
export default function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite" aria-label="Loading page">
      <span className="route-fallback__spinner" aria-hidden="true" />
    </div>
  );
}
