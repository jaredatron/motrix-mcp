import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { motrixClient } from './motrixClient.js'

const server = new McpServer({
  name: 'motrix-mcp',
  version: '0.1.0',
})

server.registerTool('add_download', {
  description: 'Add a new download to Motrix (HTTP/FTP URL, magnet link, or BitTorrent URL)',
  inputSchema: {
    uri: z.string().describe('The URL, magnet link, or BitTorrent URL to download'),
    dir: z.string().optional().describe('Download directory (overrides default)'),
    filename: z.string().optional().describe('Rename the downloaded file'),
  },
}, async ({ uri, dir, filename }) => {
  const options: Record<string, string> = {}
  if (dir) options.dir = dir
  if (filename) options.out = filename
  const gid = await motrixClient.addUri([uri], options)
  return {
    content: [{ type: 'text', text: JSON.stringify({ gid }, null, 2) }],
  }
})

server.registerTool('list_downloads', {
  description: 'List downloads from Motrix (active, waiting, and/or stopped)',
  inputSchema: {
    status: z.enum(['active', 'waiting', 'stopped', 'all']).default('all').describe('Which downloads to list'),
    limit: z.number().default(20).describe('Max number of waiting/stopped downloads to return'),
  },
}, async ({ status, limit }) => {
  const results: Record<string, unknown> = {}

  if (status === 'active' || status === 'all') {
    results.active = await motrixClient.tellActive()
  }
  if (status === 'waiting' || status === 'all') {
    results.waiting = await motrixClient.tellWaiting(0, limit)
  }
  if (status === 'stopped' || status === 'all') {
    results.stopped = await motrixClient.tellStopped(0, limit)
  }

  return {
    content: [{ type: 'text', text: JSON.stringify(results, null, 2) }],
  }
})

server.registerTool('get_download', {
  description: 'Get the status of a specific download by GID',
  inputSchema: {
    gid: z.string().describe('The download GID returned when the download was added'),
  },
}, async ({ gid }) => {
  const status = await motrixClient.tellStatus(gid)
  return {
    content: [{ type: 'text', text: JSON.stringify(status, null, 2) }],
  }
})

server.registerTool('pause_download', {
  description: 'Pause a download in Motrix',
  inputSchema: {
    gid: z.string().describe('The download GID to pause'),
  },
}, async ({ gid }) => {
  const result = await motrixClient.pause(gid)
  return {
    content: [{ type: 'text', text: JSON.stringify({ gid: result }, null, 2) }],
  }
})

server.registerTool('resume_download', {
  description: 'Resume (unpause) a download in Motrix',
  inputSchema: {
    gid: z.string().describe('The download GID to resume'),
  },
}, async ({ gid }) => {
  const result = await motrixClient.unpause(gid)
  return {
    content: [{ type: 'text', text: JSON.stringify({ gid: result }, null, 2) }],
  }
})

server.registerTool('remove_download', {
  description: 'Remove a download from Motrix',
  inputSchema: {
    gid: z.string().describe('The download GID to remove'),
    force: z.boolean().default(false).describe('Force remove without waiting for the download to stop'),
    delete_result: z.boolean().default(false).describe('Also delete the download result entry after removing'),
  },
}, async ({ gid, force, delete_result }) => {
  const result = force
    ? await motrixClient.forceRemove(gid)
    : await motrixClient.remove(gid)

  if (delete_result) {
    await motrixClient.removeDownloadResult(gid)
  }

  return {
    content: [{ type: 'text', text: JSON.stringify({ gid: result }, null, 2) }],
  }
})

server.registerTool('pause_all_downloads', {
  description: 'Pause all active downloads in Motrix',
  inputSchema: {},
}, async () => {
  await motrixClient.pauseAll()
  return {
    content: [{ type: 'text', text: 'All downloads paused' }],
  }
})

server.registerTool('resume_all_downloads', {
  description: 'Resume all paused downloads in Motrix',
  inputSchema: {},
}, async () => {
  await motrixClient.unpauseAll()
  return {
    content: [{ type: 'text', text: 'All downloads resumed' }],
  }
})

server.registerTool('get_global_stats', {
  description: 'Get global download/upload speed statistics from Motrix',
  inputSchema: {},
}, async () => {
  const stats = await motrixClient.getGlobalStat()
  return {
    content: [{ type: 'text', text: JSON.stringify(stats, null, 2) }],
  }
})

server.registerTool('purge_download_results', {
  description: 'Remove all completed, error, and removed download results from Motrix history',
  inputSchema: {},
}, async () => {
  await motrixClient.purgeDownloadResult()
  return {
    content: [{ type: 'text', text: 'Download results purged' }],
  }
})

server.registerTool('get_version', {
  description: 'Get the Motrix/aria2 version information',
  inputSchema: {},
}, async () => {
  const version = await motrixClient.getVersion()
  return {
    content: [{ type: 'text', text: JSON.stringify(version, null, 2) }],
  }
})

const transport = new StdioServerTransport()

export async function start() {
  await server.connect(transport)
}

export { server }
