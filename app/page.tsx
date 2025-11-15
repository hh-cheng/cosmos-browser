// app/page.tsx
type StatusResponse = {
  result?: {
    sync_info?: {
      latest_block_height?: string
      latest_block_hash?: string
    }
  }
}

type BlockResponse = {
  result?: {
    block_id?: {
      hash?: string
    }
    block?: {
      header?: {
        height?: string
        time?: string
        chain_id?: string
      }
    }
  }
}

async function fetchStatus(): Promise<StatusResponse | null> {
  try {
    const res = await fetch('http://localhost:26657/status', {
      cache: 'no-store',
    })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

async function fetchLatestBlock(): Promise<BlockResponse | null> {
  try {
    const res = await fetch('http://localhost:26657/block', {
      cache: 'no-store',
    })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

export default async function Home() {
  const [status, block] = await Promise.all([fetchStatus(), fetchLatestBlock()])

  const height =
    status?.result?.sync_info?.latest_block_height ??
    block?.result?.block?.header?.height ??
    'unknown'

  const header = block?.result?.block?.header
  const blockId = block?.result?.block_id

  return (
    <main
      style={{
        padding: '2rem',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont',
      }}
    >
      <h1 style={{ fontSize: '2rem', fontWeight: 600, marginBottom: '1rem' }}>
        Cosmos Local Chain Explorer
      </h1>

      <section style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 500 }}>Latest Block</h2>
        <div style={{ marginTop: '0.5rem' }}>
          <div>Height: {height}</div>
          <div>Chain ID: {header?.chain_id ?? 'unknown'}</div>
          <div>Time: {header?.time ?? 'unknown'}</div>
          <div>Block Hash: {blockId?.hash ?? 'unknown'}</div>
        </div>
      </section>

      <section>
        <h2
          style={{
            fontSize: '1.25rem',
            fontWeight: 500,
            marginBottom: '0.5rem',
          }}
        >
          Raw Block JSON
        </h2>
        <pre
          style={{
            background: '#111827',
            color: '#e5e7eb',
            padding: '1rem',
            borderRadius: '0.5rem',
            fontSize: '0.875rem',
            overflowX: 'auto',
          }}
        >
          {block
            ? JSON.stringify(block, null, 2)
            : 'Unable to fetch block from http://localhost:26657'}
        </pre>
      </section>
    </main>
  )
}
