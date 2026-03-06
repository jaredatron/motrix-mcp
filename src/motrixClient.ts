const rpcUrl = process.env.MOTRIX_RPC_URL || 'http://localhost:16800/jsonrpc'
const rpcSecret = process.env.MOTRIX_RPC_SECRET || ''

let requestId = 0

async function call(method: string, params: unknown[] = []): Promise<unknown> {
  const secret = rpcSecret ? `token:${rpcSecret}` : undefined
  const fullParams = secret ? [secret, ...params] : params

  const response = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: String(++requestId),
      method,
      params: fullParams,
    }),
  })

  const json = await response.json() as { result?: unknown; error?: { code: number; message: string } }

  if (json.error) {
    throw new Error(`Motrix RPC error ${json.error.code}: ${json.error.message}`)
  }

  return json.result
}

export const motrixClient = {
  addUri(uris: string[], options: Record<string, string> = {}) {
    return call('aria2.addUri', [uris, options]) as Promise<string>
  },
  remove(gid: string) {
    return call('aria2.remove', [gid]) as Promise<string>
  },
  forceRemove(gid: string) {
    return call('aria2.forceRemove', [gid]) as Promise<string>
  },
  pause(gid: string) {
    return call('aria2.pause', [gid]) as Promise<string>
  },
  pauseAll() {
    return call('aria2.pauseAll') as Promise<string>
  },
  unpause(gid: string) {
    return call('aria2.unpause', [gid]) as Promise<string>
  },
  unpauseAll() {
    return call('aria2.unpauseAll') as Promise<string>
  },
  tellStatus(gid: string, keys?: string[]) {
    const params: unknown[] = [gid]
    if (keys) params.push(keys)
    return call('aria2.tellStatus', params)
  },
  tellActive(keys?: string[]) {
    return call('aria2.tellActive', keys ? [keys] : [])
  },
  tellWaiting(offset: number, num: number, keys?: string[]) {
    const params: unknown[] = [offset, num]
    if (keys) params.push(keys)
    return call('aria2.tellWaiting', params)
  },
  tellStopped(offset: number, num: number, keys?: string[]) {
    const params: unknown[] = [offset, num]
    if (keys) params.push(keys)
    return call('aria2.tellStopped', params)
  },
  getGlobalStat() {
    return call('aria2.getGlobalStat')
  },
  getGlobalOption() {
    return call('aria2.getGlobalOption')
  },
  changeGlobalOption(options: Record<string, string>) {
    return call('aria2.changeGlobalOption', [options])
  },
  getVersion() {
    return call('aria2.getVersion')
  },
  purgeDownloadResult() {
    return call('aria2.purgeDownloadResult')
  },
  removeDownloadResult(gid: string) {
    return call('aria2.removeDownloadResult', [gid])
  },
}
