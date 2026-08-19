import { CheckCircle2, AlertTriangle } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export type AssignResultData = {
  assigned: number
  unplaceable: string[]
}

export function AssignResultCard({ result }: { result: AssignResultData }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Assignment Result</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle2 className="size-4 text-green-600" />
          {result.assigned} camper{result.assigned === 1 ? "" : "s"} assigned
        </div>
        {result.unplaceable.length > 0 ? (
          <div className="flex flex-col gap-1 text-sm">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-600" />
              {result.unplaceable.length} camper{result.unplaceable.length === 1 ? "" : "s"} could
              not be placed
            </div>
            <ul className="ml-6 list-disc text-muted-foreground">
              {result.unplaceable.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="size-4 text-green-600" />
            Everyone was placed.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
