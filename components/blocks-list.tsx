'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Blocks, Hash, FileText } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import {
  fetchBlock,
  fetchBlockHeight,
  type BlockResponse,
} from '@/lib/cosmos-api'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type BlockListItem = {
  height: string
  hash: string
  time: string
  txCount: number
  proposer?: string
}

function formatTimeAgo(time: string): string {
  try {
    const blockTime = new Date(time)
    const now = new Date()
    const diffMs = now.getTime() - blockTime.getTime()
    const diffSecs = Math.floor(diffMs / 1000)
    const diffMins = Math.floor(diffSecs / 60)

    if (diffSecs < 60) {
      return `${diffSecs} secs ago`
    }
    if (diffMins < 60) {
      return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`
    }
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
    }
    const diffDays = Math.floor(diffHours / 24)
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
  } catch {
    return 'unknown'
  }
}

function truncateHash(hash: string, length = 8): string {
  if (hash.length <= length) return hash
  return `${hash.slice(0, length)}...${hash.slice(-length)}`
}

export function BlocksList() {
  const [blocks, setBlocks] = useState<BlockListItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [latestHeight, setLatestHeight] = useState<string | null>(null)

  const fetchBlocks = async () => {
    try {
      const height = await fetchBlockHeight()
      if (!height) return

      setLatestHeight(height)
      const heightNum = parseInt(height, 10)
      const blockPromises: Promise<BlockResponse | null>[] = []

      // Fetch the latest 10 blocks
      for (let i = 0; i < 10 && heightNum - i >= 0; i++) {
        blockPromises.push(fetchBlock(String(heightNum - i)))
      }

      const blockResults = await Promise.all(blockPromises)
      const blockList: BlockListItem[] = []

      for (const block of blockResults) {
        if (!block?.result?.block) continue

        const header = block.result.block.header
        const blockId = block.result.block_id
        const txs = block.result.block.data?.txs || []

        if (header?.height && blockId?.hash) {
          blockList.push({
            height: header.height,
            hash: blockId.hash,
            time: header.time || '',
            txCount: txs.length,
            proposer: header.proposer_address,
          })
        }
      }

      setBlocks(blockList)
    } catch (error) {
      console.error('Error fetching blocks:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchBlocks()
    const interval = setInterval(fetchBlocks, 3000)
    return () => clearInterval(interval)
  }, [])

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Blocks className="h-5 w-5" />
            <CardTitle>Latest Blocks</CardTitle>
          </div>
          <CardDescription>Loading blocks...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Blocks className="h-5 w-5" />
            <CardTitle>Latest Blocks</CardTitle>
          </div>
          {latestHeight && (
            <Badge variant="secondary" className="font-mono">
              Latest: {latestHeight}
            </Badge>
          )}
        </div>
        <CardDescription>
          Recent blocks from the chain (auto-refreshes every 3s)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {blocks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No blocks found
            </div>
          ) : (
            blocks.map((block) => (
              <Link
                key={block.height}
                href={`/blocks/${block.height}`}
                className="block"
              >
                <div className="flex items-center gap-4 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <Blocks className="h-4 w-4 text-muted-foreground shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold">
                          {block.height}
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {formatTimeAgo(block.time)}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5" />
                      <span>{block.txCount} txns</span>
                    </div>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Hash className="h-3.5 w-3.5 shrink-0" />
                      <span className="font-mono text-xs truncate max-w-[120px]">
                        {truncateHash(block.hash, 6)}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
