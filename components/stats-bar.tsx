import { Badge } from "@/components/ui/badge"

export function StatsBar({ total, assigned }: { total: number; assigned: number }) {
  const unassigned = total - assigned
  const pct = total === 0 ? 0 : Math.round((assigned / total) * 100)

  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="secondary">Total: {total}</Badge>
      <Badge variant="secondary">Assigned: {assigned}</Badge>
      <Badge variant="secondary">Unassigned: {unassigned}</Badge>
      <Badge variant="secondary">{pct}% assigned</Badge>
    </div>
  )
}
