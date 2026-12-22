interface ProductValue {
  id: string;
  name: string;
  slug: string;
  iconName?: string | null;
}

export function ValueBadge({ value }: { value: ProductValue }) {
  return <span className="badge">{value.name}</span>;
}

interface ValueBadgeListProps {
  values: ProductValue[];
  maxDisplay?: number;
  className?: string;
}

export function ValueBadgeList({ values, maxDisplay = 3, className = '' }: ValueBadgeListProps) {
  if (!values || values.length === 0) return null;

  const remainingCount = values.length - maxDisplay;

  return (
    <div className={`flex flex-wrap gap-1.5 ${className}`}>
      {values.slice(0, maxDisplay).map((value) => (
        <ValueBadge key={value.id} value={value} />
      ))}
      {remainingCount > 0 && <span className="badge">{remainingCount} more</span>}
    </div>
  );
}
