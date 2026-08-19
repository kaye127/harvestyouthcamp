"use client"

import * as React from "react"
import { WifiOff } from "lucide-react"

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = React.useState(
    () => typeof navigator === "undefined" || navigator.onLine
  )

  React.useEffect(() => {
    function handleOnline() {
      setIsOnline(true)
    }
    function handleOffline() {
      setIsOnline(false)
    }

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)
    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  return isOnline
}

export function OfflineBanner() {
  const isOnline = useOnlineStatus()

  if (isOnline) return null

  return (
    <div className="flex items-center justify-center gap-2 bg-amber-500/15 px-4 py-2 text-sm font-medium text-amber-700 dark:text-amber-400">
      <WifiOff className="size-4" />
      You&apos;re offline — showing cached data. Sync unavailable.
    </div>
  )
}
