type BrandProps = {
  compact?: boolean;
};

export function Brand({ compact = false }: BrandProps) {
  return (
    <span className="brand" aria-label="Terabits">
      <span className="brand-mark" aria-hidden="true">
        T
      </span>

      {!compact && (
        <span className="brand-name">
          Terabits<span className="brand-dot">.</span>
        </span>
      )}
    </span>
  );
}
