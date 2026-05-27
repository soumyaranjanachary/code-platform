type AnalysisCardProps = {
  label: string;
  value: string;
};

export default function AnalysisCard({ label, value }: AnalysisCardProps) {
  return (
    <div className="app-card-soft p-4">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-fuchsia-500">
        {label}
      </p>
      <p className="mt-3 whitespace-pre-wrap leading-7">{value}</p>
    </div>
  );
}
