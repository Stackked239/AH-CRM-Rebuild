import { useEffect, useRef, useCallback } from 'react'
import { RealtimeChannel } from '@supabase/supabase-js'
import {
  RealtimeEvent,
  RealtimePayload,
  RealtimeCallback,
  subscribeToTable,
  unsubscribeFromChannel,
} from '@/lib/supabase/realtime'

/**
 * Options for the useRealtime hook
 */
export interface UseRealtimeOptions<T extends Record<string, unknown>> {
  /** The table to subscribe to */
  table: string
  /** The database schema (defaults to 'public') */
  schema?: string
  /** The event type to listen for (defaults to '*' for all events) */
  event?: RealtimeEvent
  /** Optional filter (e.g., 'account_id=eq.123') */
  filter?: string
  /** Whether the subscription is enabled (defaults to true) */
  enabled?: boolean
  /** Callback for INSERT events */
  onInsert?: (payload: RealtimePayload<T>) => void
  /** Callback for UPDATE events */
  onUpdate?: (payload: RealtimePayload<T>) => void
  /** Callback for DELETE events */
  onDelete?: (payload: RealtimePayload<T>) => void
  /** Callback for any change event */
  onChange?: (payload: RealtimePayload<T>) => void
}

/**
 * React hook for subscribing to Supabase Realtime changes on a table.
 * Automatically handles cleanup on unmount.
 *
 * @example
 * // Subscribe to all changes on contacts table
 * useRealtime({
 *   table: 'contacts',
 *   onChange: (payload) => {
 *     console.log('Contact changed:', payload)
 *     refetch()
 *   }
 * })
 *
 * @example
 * // Subscribe to specific events with filtering
 * useRealtime({
 *   table: 'opportunities',
 *   filter: 'owner_id=eq.user-123',
 *   onInsert: (payload) => console.log('New opportunity:', payload.new),
 *   onUpdate: (payload) => console.log('Updated:', payload.old, '->', payload.new),
 *   onDelete: (payload) => console.log('Deleted:', payload.old)
 * })
 */
export function useRealtime<T extends Record<string, unknown>>(
  options: UseRealtimeOptions<T>
): void {
  const {
    table,
    schema = 'public',
    event = '*',
    filter,
    enabled = true,
    onInsert,
    onUpdate,
    onDelete,
    onChange,
  } = options

  const channelRef = useRef<RealtimeChannel | null>(null)

  // Memoize the callback to handle all event types
  const handleChange = useCallback<RealtimeCallback<T>>(
    (payload) => {
      // Call the general onChange callback
      onChange?.(payload)

      // Call specific event callbacks
      switch (payload.eventType) {
        case 'INSERT':
          onInsert?.(payload)
          break
        case 'UPDATE':
          onUpdate?.(payload)
          break
        case 'DELETE':
          onDelete?.(payload)
          break
      }
    },
    [onChange, onInsert, onUpdate, onDelete]
  )

  useEffect(() => {
    if (!enabled) {
      return
    }

    // Subscribe to the table
    channelRef.current = subscribeToTable<T>({
      table,
      schema,
      event,
      filter,
      callback: handleChange,
    })

    // Cleanup on unmount or when dependencies change
    return () => {
      if (channelRef.current) {
        unsubscribeFromChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [table, schema, event, filter, enabled, handleChange])
}

/**
 * Hook for subscribing to a specific record's changes
 *
 * @example
 * useRealtimeRecord({
 *   table: 'contacts',
 *   id: contactId,
 *   onUpdate: (payload) => setContact(payload.new)
 * })
 */
export function useRealtimeRecord<T extends Record<string, unknown>>(
  options: Omit<UseRealtimeOptions<T>, 'filter'> & {
    /** The record ID to filter on */
    id: string | null | undefined
    /** The ID column name (defaults to 'id') */
    idColumn?: string
  }
): void {
  const { id, idColumn = 'id', ...rest } = options

  useRealtime<T>({
    ...rest,
    filter: id ? `${idColumn}=eq.${id}` : undefined,
    enabled: rest.enabled !== false && !!id,
  })
}

/**
 * Hook for subscribing to changes filtered by a foreign key
 *
 * @example
 * // Subscribe to all activities for a specific account
 * useRealtimeByForeignKey({
 *   table: 'activities',
 *   foreignKey: 'account_id',
 *   foreignKeyValue: accountId,
 *   onChange: (payload) => refetchActivities()
 * })
 */
export function useRealtimeByForeignKey<T extends Record<string, unknown>>(
  options: Omit<UseRealtimeOptions<T>, 'filter'> & {
    /** The foreign key column name */
    foreignKey: string
    /** The foreign key value to filter on */
    foreignKeyValue: string | null | undefined
  }
): void {
  const { foreignKey, foreignKeyValue, ...rest } = options

  useRealtime<T>({
    ...rest,
    filter: foreignKeyValue ? `${foreignKey}=eq.${foreignKeyValue}` : undefined,
    enabled: rest.enabled !== false && !!foreignKeyValue,
  })
}
