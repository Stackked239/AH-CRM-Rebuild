import { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js'
import { createClient } from './client'

// Event types for Postgres changes
export type RealtimeEvent = 'INSERT' | 'UPDATE' | 'DELETE' | '*'

// Payload type for realtime changes
export type RealtimePayload<T extends Record<string, unknown>> = RealtimePostgresChangesPayload<T>

// Callback type for handling changes
export type RealtimeCallback<T extends Record<string, unknown>> = (
  payload: RealtimePayload<T>
) => void

// Configuration for a realtime subscription
export interface RealtimeSubscriptionConfig<T extends Record<string, unknown>> {
  table: string
  schema?: string
  event?: RealtimeEvent
  filter?: string
  callback: RealtimeCallback<T>
}

/**
 * Creates a realtime subscription to a Supabase table
 * @param config - Configuration for the subscription
 * @returns The realtime channel for cleanup
 */
export function subscribeToTable<T extends Record<string, unknown>>(
  config: RealtimeSubscriptionConfig<T>
): RealtimeChannel {
  const { table, schema = 'public', event = '*', filter, callback } = config
  const supabase = createClient()

  const channelName = `realtime:${schema}:${table}:${event}:${filter || 'all'}`

  const channel = supabase
    .channel(channelName)
    .on<T>(
      'postgres_changes',
      {
        event,
        schema,
        table,
        filter,
      },
      callback
    )
    .subscribe()

  return channel
}

/**
 * Unsubscribes from a realtime channel
 * @param channel - The channel to unsubscribe from
 */
export async function unsubscribeFromChannel(channel: RealtimeChannel): Promise<void> {
  const supabase = createClient()
  await supabase.removeChannel(channel)
}

/**
 * Creates multiple subscriptions to different events on the same table
 * @param table - The table to subscribe to
 * @param callbacks - Object mapping event types to callbacks
 * @param options - Additional options (schema, filter)
 * @returns Array of channels for cleanup
 */
export function subscribeToTableEvents<T extends Record<string, unknown>>(
  table: string,
  callbacks: Partial<Record<RealtimeEvent, RealtimeCallback<T>>>,
  options?: { schema?: string; filter?: string }
): RealtimeChannel[] {
  const channels: RealtimeChannel[] = []
  const { schema = 'public', filter } = options || {}

  for (const [event, callback] of Object.entries(callbacks)) {
    if (callback !== undefined) {
      const channel = subscribeToTable<T>({
        table,
        schema,
        event: event as RealtimeEvent,
        filter,
        callback,
      })
      channels.push(channel)
    }
  }

  return channels
}

/**
 * Unsubscribes from multiple channels
 * @param channels - Array of channels to unsubscribe from
 */
export async function unsubscribeFromChannels(channels: RealtimeChannel[]): Promise<void> {
  await Promise.all(channels.map(unsubscribeFromChannel))
}
