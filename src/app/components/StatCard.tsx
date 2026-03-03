// Pattern: Presentational Component
export function StatCard({
  title,
  value,
  tone = "slate",
}: Readonly<{
  title: string;
  value: number | string;
  tone?: "slate" | "green" | "red";
}>) {
  const toneMap = {
    slate: "bg-slate-50 text-slate-800",
    green: "bg-green-50 text-green-800",
    red: "bg-rose-50 text-rose-800",
  } as const;
  const toneClass = toneMap[tone];

  return (
    <div className={`rounded-xl p-4 ${toneClass}`}>
      <p className="text-xs font-medium uppercase tracking-wide">{title}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}
