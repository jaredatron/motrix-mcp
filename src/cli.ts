import repl from 'node:repl'
import path from 'node:path'
import os from 'node:os'
import { motrixClient } from './motrixClient.js'

const r = repl.start('> ')
r.context.motrix = motrixClient
r.context.motrixClient = motrixClient
r.setupHistory(path.join(os.homedir(), '.motrix-mcp-cli-history'), () => {})
