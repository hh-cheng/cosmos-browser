// lib/cosmos-api.ts
export type StatusResponse = {
  result?: {
    sync_info?: {
      latest_block_height?: string
      latest_block_hash?: string
    }
  }
}

export type BlockResponse = {
  result?: {
    block_id?: {
      hash?: string
    }
    block?: {
      header?: {
        height?: string
        time?: string
        chain_id?: string
        proposer_address?: string
        num_txs?: string
      }
      data?: {
        txs?: string[]
      }
    }
  }
}

const RPC_URL = 'http://localhost:26657'

export async function fetchStatus(): Promise<StatusResponse | null> {
  try {
    const res = await fetch(`${RPC_URL}/status`, { cache: 'no-store' })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

export async function fetchBlock(
  height?: string,
): Promise<BlockResponse | null> {
  try {
    const url = height
      ? `${RPC_URL}/block?height=${height}`
      : `${RPC_URL}/block`
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

export async function fetchBlockHeight(): Promise<string | null> {
  const status = await fetchStatus()
  return status?.result?.sync_info?.latest_block_height ?? null
}
