export function SkeletonCard() {
  return (
    <div className="bg-surface dark:bg-dark-surface rounded-lg border border-border dark:border-dark-border p-4 space-y-3 animate-pulse">
      <div className="h-6 bg-muted dark:bg-dark-muted rounded-lg w-3/4"></div>
      <div className="h-4 bg-muted dark:bg-dark-muted rounded-lg w-full"></div>
      <div className="h-4 bg-muted dark:bg-dark-muted rounded-lg w-5/6"></div>
      <div className="flex gap-2 pt-2">
        <div className="h-8 bg-muted dark:bg-dark-muted rounded-lg flex-1"></div>
        <div className="h-8 bg-muted dark:bg-dark-muted rounded-lg flex-1"></div>
      </div>
    </div>
  );
}

export function SkeletonLine() {
  return (
    <div className="h-4 bg-muted dark:bg-dark-muted rounded-lg animate-pulse w-full"></div>
  );
}

export function SkeletonTable() {
  return (
    <div className="space-y-2 animate-pulse">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex gap-4 p-4">
          <div className="h-10 bg-muted dark:bg-dark-muted rounded-lg flex-1"></div>
          <div className="h-10 bg-muted dark:bg-dark-muted rounded-lg flex-1"></div>
          <div className="h-10 bg-muted dark:bg-dark-muted rounded-lg flex-1"></div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {[...Array(6)].map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export default function LoadingSkeleton({ type = "card" }) {
  const skeletons = {
    card: <SkeletonCard />,
    line: <SkeletonLine />,
    table: <SkeletonTable />,
    grid: <SkeletonGrid />,
  };

  return skeletons[type] || <SkeletonCard />;
}
