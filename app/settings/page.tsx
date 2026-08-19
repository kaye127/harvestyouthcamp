"use client"

import * as React from "react"
import useSWR, { mutate } from "swr"
import { Loader2, RefreshCw } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { apiRequest, fetcher } from "@/lib/fetcher"
import { useOnlineStatus } from "@/components/offline-banner"
import type { SyncLogDTO } from "@/lib/types"

const maskedUrl = (() => {
  const url = process.env.NEXT_PUBLIC_GOOGLE_SHEET_CSV_URL ?? ""
  if (!url) return null
  return url.length > 60 ? `${url.slice(0, 60)}…` : url
})()

export default function SettingsPage() {
  const isOnline = useOnlineStatus()
  const [isSyncing, setIsSyncing] = React.useState(false)
  const { data: logs } = useSWR<SyncLogDTO[]>("/api/synclogs", fetcher)

  async function handleSync() {
    setIsSyncing(true)
    try {
      const result = await apiRequest<{
        added: number
        updated: number
        unchanged: number
        total: number
      }>("/api/sync", { method: "POST" })
      toast.success(
        `Sync complete: ${result.added} added, ${result.updated} updated, ${result.unchanged} unchanged (of ${result.total} total).`
      )
      mutate("/api/synclogs")
      mutate((key) => typeof key === "string" && key.startsWith("/api/campers"))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sync failed.")
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-muted-foreground text-sm">
          Sync configuration and history for the camp roster.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Google Sheet Sync</CardTitle>
          <CardDescription>
            {maskedUrl
              ? `Source: ${maskedUrl}`
              : "GOOGLE_SHEET_CSV_URL is not exposed to the client. Configured server-side in .env.local."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-3">
          <Button
            onClick={handleSync}
            disabled={isSyncing || !isOnline}
            title={!isOnline ? "Connect to the internet to sync" : undefined}
          >
            {isSyncing ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 size-4" />
            )}
            Sync from Google Sheets
          </Button>
          {!isOnline && (
            <span className="text-muted-foreground text-sm">
              Connect to the internet to sync.
            </span>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Last 5 syncs</CardTitle>
        </CardHeader>
        <CardContent>
          {!logs || logs.length === 0 ? (
            <p className="text-muted-foreground text-sm">No syncs yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Synced At</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead>Unchanged</TableHead>
                  <TableHead>Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log._id}>
                    <TableCell>{new Date(log.syncedAt).toLocaleString()}</TableCell>
                    <TableCell>{log.added}</TableCell>
                    <TableCell>{log.updated}</TableCell>
                    <TableCell>{log.unchanged}</TableCell>
                    <TableCell>{log.total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
