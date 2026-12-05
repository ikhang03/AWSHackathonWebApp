export const GRADE_INFO: Record<string, { label: string; meaning: string }> = {
  A: { label: 'A — Như mới', meaning: 'Like new' },
  B: { label: 'B — Trầy nhẹ', meaning: 'Light wear' },
  C: { label: 'C — Trầy rõ', meaning: 'Visible wear' },
  Parts: { label: 'Parts — Lấy linh kiện', meaning: 'For parts' },
};

/** Each grade has its own badge color (brand palette). */
export function GradeBadge({ grade }: { grade: string }) {
  return <span className={`badge badge-${grade}`}>{grade}</span>;
}
