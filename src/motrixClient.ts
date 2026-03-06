const rpcUrl = process.env.MOTRIX_RPC_URL || 'http://localhost:16800/jsonrpc'
const rpcSecret = process.env.MOTRIX_RPC_SECRET || ''

let requestId = 0

async function call<T>(method: string, params: unknown[] = []): Promise<T> {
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

  return json.result as T;
}

export const motrixClient = {
  addUri(uris: string[], options: Record<string, string> = {}) {
    return call<string>('aria2.addUri', [uris, options])
  },
  remove(gid: string) {
    return call<string>('aria2.remove', [gid])
  },
  forceRemove(gid: string) {
    return call<string>('aria2.forceRemove', [gid])
  },
  pause(gid: string) {
    return call<string>('aria2.pause', [gid])
  },
  pauseAll() {
    return call<string>('aria2.pauseAll')
  },
  unpause(gid: string) {
    return call<string>('aria2.unpause', [gid])
  },
  unpauseAll() {
    return call<string>('aria2.unpauseAll')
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
