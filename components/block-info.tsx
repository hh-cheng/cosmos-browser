'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { Blocks, Hash, Clock, Link as LinkIcon, RefreshCw } from 'lucide-react'
import {
  fetchStatus,
  fetchBlock,
  type StatusResponse,
  type BlockResponse,
} from '@/lib/cosmos-api'

export function BlockInfo() {
  const [status, setStatus] = useState<StatusResponse | null>(null)
  const [block, setBlock] = useState<BlockResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [statusData, blockData] = await Promise.all([
        fetchStatus(),
        fetchBlock(),
      ])
      setStatus(statusData)
      setBlock(blockData)
      setLastUpdate(new Date())
    } catch (error) {
      console.error('Error fetching block data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // Initial fetch
    fetchData()

    // Set up interval to refresh every 3 seconds
    const interval = setInterval(() => {
      fetchData()
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const height =
    status?.result?.sync_info?.latest_block_height ??
    block?.result?.block?.header?.height ??
    'unknown'

  const header = block?.result?.block?.header
  const blockId = block?.result?.block_id

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Blocks className="h-5 w-5" />
              <CardTitle>Latest Block</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchData}
                disabled={isLoading}
                className="rounded-md p-1.5 hover:bg-muted transition-colors disabled:opacity-50"
                aria-label="Refresh"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
                />
              </button>
              <span className="text-xs text-muted-foreground">
                {lastUpdate.toLocaleTimeString()}
              </span>
            </div>
          </div>
          <CardDescription>
            Current block information from the chain (auto-refreshes every 3s)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Blocks className="h-4 w-4" />
                Height
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className="text-base font-mono px-3 py-1.5"
                >
                  {height}
                </Badge>
                <Link href={`/blocks/${height}`}>
                  <Button variant="ghost" size="sm" className="h-7">
                    View Details
                  </Button>
                </Link>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <LinkIcon className="h-4 w-4" />
                Chain ID
              </div>
              <Badge
                variant="outline"
                className="text-base font-mono px-3 py-1.5"
              >
                {header?.chain_id ?? 'unknown'}
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Clock className="h-4 w-4" />
                Time
              </div>
              <div className="text-sm font-mono">
                {header?.time ?? 'unknown'}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Hash className="h-4 w-4" />
                Block Hash
              </div>
              <div className="text-sm font-mono break-all text-muted-foreground">
                {blockId?.hash ?? 'unknown'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Raw Block JSON</CardTitle>
          <CardDescription>Complete block data in JSON format</CardDescription>
        </CardHeader>
        <CardContent>
          <Separator className="mb-4" />
          <pre className="rounded-lg bg-muted p-4 text-sm font-mono overflow-x-auto">
            {block
              ? JSON.stringify(block, null, 2)
              : 'Unable to fetch block from http://localhost:26657'}
          </pre>
        </CardContent>
      </Card>
    </>
  )
}
