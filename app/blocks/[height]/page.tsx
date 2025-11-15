import Link from 'next/link'
import { notFound } from 'next/navigation'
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
import {
  Blocks,
  Hash,
  Clock,
  Link as LinkIcon,
  ArrowLeft,
  FileText,
} from 'lucide-react'
import { fetchBlock, type BlockResponse } from '@/lib/cosmos-api'

function formatTime(time: string): string {
  try {
    return new Date(time).toLocaleString()
  } catch {
    return time
  }
}

function truncateHash(hash: string, length = 16): string {
  if (hash.length <= length * 2 + 3) return hash
  return `${hash.slice(0, length)}...${hash.slice(-length)}`
}

type PageProps = {
  params: Promise<{ height: string }>
}

export default async function BlockDetailPage({ params }: PageProps) {
  const { height } = await params
  const block = await fetchBlock(height)

  if (!block?.result?.block) {
    notFound()
  }

  const header = block.result.block.header
  const blockId = block.result.block_id
  const txs = block.result.block.data?.txs || []

  return (
    <main className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">Block Details</h1>
            <p className="text-muted-foreground">
              Detailed information about block {height}
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Blocks className="h-5 w-5" />
              <CardTitle>Block Information</CardTitle>
            </div>
            <CardDescription>Overview of block data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Blocks className="h-4 w-4" />
                  Height
                </div>
                <Badge
                  variant="secondary"
                  className="text-base font-mono px-3 py-1.5"
                >
                  {header?.height ?? 'unknown'}
                </Badge>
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
                  {header?.time ? formatTime(header.time) : 'unknown'}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <FileText className="h-4 w-4" />
                  Transactions
                </div>
                <Badge
                  variant="secondary"
                  className="text-base font-mono px-3 py-1.5"
                >
                  {txs.length} txns
                </Badge>
              </div>

              <div className="space-y-2 md:col-span-2">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Hash className="h-4 w-4" />
                  Block Hash
                </div>
                <div className="text-sm font-mono break-all bg-muted p-3 rounded-lg">
                  {blockId?.hash ?? 'unknown'}
                </div>
              </div>

              {header?.proposer_address && (
                <div className="space-y-2 md:col-span-2">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Hash className="h-4 w-4" />
                    Proposer Address
                  </div>
                  <div className="text-sm font-mono break-all bg-muted p-3 rounded-lg">
                    {header.proposer_address}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {txs.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Transactions ({txs.length})</CardTitle>
              <CardDescription>
                List of transaction hashes in this block
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Separator className="mb-4" />
              <div className="space-y-2">
                {txs.map((tx, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 p-3 rounded-lg border bg-muted/50"
                  >
                    <Hash className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="font-mono text-sm break-all">
                      {truncateHash(tx, 20)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Raw Block JSON</CardTitle>
            <CardDescription>
              Complete block data in JSON format
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Separator className="mb-4" />
            <pre className="rounded-lg bg-muted p-4 text-sm font-mono overflow-x-auto max-h-[600px] overflow-y-auto">
              {JSON.stringify(block, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
