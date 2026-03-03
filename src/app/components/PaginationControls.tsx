// Pattern: Presentational Component
export function PaginationControls({
  page,
  totalPages,
  onPrev,
  onNext,
}: Readonly<{
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
}>) {
  return (
    <div className="flex items-center justify-end gap-2 pt-3">
      <button
        type="button"
        onClick={onPrev}
        disabled={page <= 1}
        className="rounded-md border border-slate-300 px-3 py-1 text-xs disabled:opacity-50"
      >
        Prev
      </button>
      <span className="text-xs text-slate-500">
        Page {page} / {totalPages}
      </span>
      <button
        type="button"
        onClick={onNext}
        disabled={page >= totalPages}
        className="rounded-md border border-slate-300 px-3 py-1 text-xs disabled:opacity-50"
      >
        Next
      </button>
    </div>
  );
}
