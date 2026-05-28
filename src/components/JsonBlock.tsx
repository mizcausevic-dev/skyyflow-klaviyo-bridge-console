interface JsonBlockProps {
  value: unknown;
  label?: string;
}

export function JsonBlock({ value, label }: JsonBlockProps) {
  return (
    <div className="json-block">
      {label && <p className="json-block__label">{label}</p>}
      <pre>{JSON.stringify(value, null, 2)}</pre>
    </div>
  );
}
