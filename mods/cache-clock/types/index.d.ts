/**
 * State contract for the cache-clock mod: what it keeps in $.state so a hot
 * reload keeps the clock, plus the usage split it reads when the runtime has it.
 */

/**
 * The per-TTL cache-write split the Messages API reports. Not part of the
 * engine's TurnUsage/ModelUsage contract (four counts only), so it is read
 * defensively and may be absent at run time.
 */
export type CacheClockUsageSplit = {
  cache_creation?: {
    ephemeral_1h_input_tokens?: number
    ephemeral_5m_input_tokens?: number
  } | null
}

/**
 * One main-thread tool call in the history pane: its start (epoch ms), its input as stored
 * (absent for file edits and writes, which keep their name alone) and the error when it failed.
 */
export type CacheClockCall = { id: string; tool: string; at: number; input?: string; error?: string }

declare module 'claude-code' {
  interface PluginState {
    'cache-clock': {
      /** Epoch ms of the last main-thread response (or kept-warm fork) that touched the cache. */
      lastAt: number | null
      /** TTL of the cached prefix in ms; null until one is known. */
      ttlMs: number | null
      /** True while a Keep warm fork is in flight. */
      isWarming: boolean
      /** Session counts for the second row: main-thread turns and tool calls by category, subagent calls in total. */
      counts: { turns: number; tools: Partial<Record<string, number>>; subTools: number }
      /** The session's last main-thread tool calls, oldest first, capped; the history pane reads it. */
      history: Shaped<CacheClockCall[]>
      /** The id of the one expanded history row; null while none is. */
      expanded: string | null
    }
  }
}
