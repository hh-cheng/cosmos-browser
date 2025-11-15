import dynamic from 'next/dynamic'

const BlockInfo = dynamic(() =>
  import('@/components/block-info').then((mod) => ({
    default: mod.BlockInfo,
  })),
)

const BlocksList = dynamic(() =>
  import('@/components/blocks-list').then((mod) => ({
    default: mod.BlocksList,
  })),
)

export default function Home() {
  return (
    <main className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">
            Cosmos Local Chain Explorer
          </h1>
          <p className="text-muted-foreground">
            Explore your local Cosmos blockchain network
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <BlockInfo />
          </div>
          <div className="space-y-6">
            <BlocksList />
          </div>
        </div>
      </div>
    </main>
  )
}
