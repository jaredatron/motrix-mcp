# Motrix MCP Server

This a personal project and should probably not be used by anyone else.

## Goal

The goal of this package is to provide an MCP interface to the Motrix download manager via its aria2 RPC API.

Prompts to an LLM like "what downloads do i have in motrix" should call the aria2 RPC API and summarize the downloads.


## Setup

1. Copy the example environment file:
   ```
   cp .env.example .env
   ```

2. Fill in your Motrix settings in `.env`:
   - `MOTRIX_RPC_URL` — the aria2 RPC endpoint (default: `http://localhost:16800/jsonrpc`)
   - `MOTRIX_RPC_SECRET` — the RPC secret token (found in Motrix preferences under Advanced)

## Motrix RPC

Motrix uses aria2's JSON-RPC protocol. See the [aria2 RPC docs](https://aria2.github.io/manual/en/html/aria2c.html#rpc-interface) for details.
