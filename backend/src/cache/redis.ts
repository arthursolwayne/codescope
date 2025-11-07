import { createClient, RedisClientType } from 'redis'
import type { CacheEntry } from '../types/index.js'

let redisClient: RedisClientType | null = null
const REDIS_ENABLED = process.env.REDIS_ENABLED === 'true'
const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379'
const DEFAULT_TTL = parseInt(process.env.CACHE_TTL || '3600', 10)

/**
 * Initialize Redis client
 */
export async function initRedis(): Promise<void> {
  if (!REDIS_ENABLED) {
    console.log('[Cache] Redis is disabled, using in-memory cache')
    return
  }

  try {
    redisClient = createClient({ url: REDIS_URL })

    redisClient.on('error', (err) => {
      console.error('[Redis] Error:', err)
    })

    redisClient.on('connect', () => {
      console.log('[Redis] Connected')
    })

    await redisClient.connect()
  } catch (error) {
    console.error('[Redis] Failed to connect:', error)
    redisClient = null
  }
}

/**
 * Close Redis connection
 */
export async function closeRedis(): Promise<void> {
  if (redisClient) {
    await redisClient.quit()
    redisClient = null
  }
}

// In-memory fallback cache
const memoryCache = new Map<string, CacheEntry>()

/**
 * Get value from cache
 */
export async function getCache<T = any>(key: string): Promise<T | null> {
  try {
    if (redisClient && redisClient.isOpen) {
      const value = await redisClient.get(key)
      return value ? JSON.parse(value) : null
    } else {
      // Fallback to memory cache
      const entry = memoryCache.get(key)
      if (entry) {
        const now = Date.now()
        const ttl = entry.ttl || DEFAULT_TTL
        if (now - entry.createdAt < ttl * 1000) {
          return entry.value
        } else {
          memoryCache.delete(key)
        }
      }
      return null
    }
  } catch (error) {
    console.error('[Cache] Get error:', error)
    return null
  }
}

/**
 * Set value in cache
 */
export async function setCache(
  key: string,
  value: any,
  ttl: number = DEFAULT_TTL
): Promise<void> {
  try {
    if (redisClient && redisClient.isOpen) {
      await redisClient.setEx(key, ttl, JSON.stringify(value))
    } else {
      // Fallback to memory cache
      memoryCache.set(key, {
        key,
        value,
        ttl,
        createdAt: Date.now(),
      })
    }
  } catch (error) {
    console.error('[Cache] Set error:', error)
  }
}

/**
 * Delete value from cache
 */
export async function deleteCache(key: string): Promise<void> {
  try {
    if (redisClient && redisClient.isOpen) {
      await redisClient.del(key)
    } else {
      memoryCache.delete(key)
    }
  } catch (error) {
    console.error('[Cache] Delete error:', error)
  }
}

/**
 * Clear all cache
 */
export async function clearCache(): Promise<void> {
  try {
    if (redisClient && redisClient.isOpen) {
      await redisClient.flushAll()
    } else {
      memoryCache.clear()
    }
  } catch (error) {
    console.error('[Cache] Clear error:', error)
  }
}

/**
 * Generate cache key
 */
export function generateCacheKey(prefix: string, ...parts: string[]): string {
  return `codescope:${prefix}:${parts.join(':')}`
}
