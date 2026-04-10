export default function LoadingState({ label = 'Loading your workspace...' }) {
  return (
    <div className="loading-state">
      <div className="loading-state__spinner" />
      <div>
        <strong>{label}</strong>
        <p>Preparing inventory data and permissions.</p>
      </div>
    </div>
  );
}

