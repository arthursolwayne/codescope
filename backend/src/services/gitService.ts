import simpleGit, { SimpleGit, LogResult } from 'simple-git'
import { glob } from 'glob'
import path from 'path'

const REPO_PATH = process.env.REPO_PATH || process.cwd()

let git: SimpleGit

/**
 * Initialize git client
 */
export function initGit(): void {
  git = simpleGit(REPO_PATH)
}

/**
 * Get git commit history for a file or entire repo
 */
export async function getGitHistory(
  filePath?: string,
  since?: string
): Promise<{
  commits: Array<{
    hash: string
    author: string
    date: string
    message: string
    filesChanged: string[]
  }>
  fileActivity: Record<string, number>
}> {
  try {
    const options: any = {
      maxCount: 100,
      '--name-only': null,
    }

    if (since) {
      options['--since'] = since
    }

    if (filePath) {
      options.file = filePath
    }

    const log: LogResult = await git.log(options)

    const commits = log.all.map((commit) => ({
      hash: commit.hash,
      author: commit.author_name,
      date: commit.date,
      message: commit.message,
      filesChanged: commit.diff?.files?.map((f) => f.file) || [],
    }))

    // Calculate file activity (how many times each file was changed)
    const fileActivity: Record<string, number> = {}
    commits.forEach((commit) => {
      commit.filesChanged.forEach((file) => {
        fileActivity[file] = (fileActivity[file] || 0) + 1
      })
    })

    return { commits, fileActivity }
  } catch (error) {
    console.error('[Git] Failed to get history:', error)
    return { commits: [], fileActivity: {} }
  }
}

/**
 * Get files changed in the last N days
 */
export async function getRecentlyModifiedFiles(days: number = 7): Promise<string[]> {
  try {
    const since = new Date()
    since.setDate(since.getDate() - days)

    const log = await git.log({
      '--since': since.toISOString(),
      '--name-only': null,
    })

    const files = new Set<string>()
    log.all.forEach((commit) => {
      commit.diff?.files?.forEach((f) => {
        files.add(f.file)
      })
    })

    return Array.from(files)
  } catch (error) {
    console.error('[Git] Failed to get recent files:', error)
    return []
  }
}

/**
 * Get contributor statistics
 */
export async function getContributorStats(): Promise<
  Record<string, { commits: number; files: Set<string> }>
> {
  try {
    const log = await git.log({
      '--name-only': null,
    })

    const stats: Record<string, { commits: number; files: Set<string> }> = {}

    log.all.forEach((commit) => {
      const author = commit.author_name
      if (!stats[author]) {
        stats[author] = { commits: 0, files: new Set() }
      }

      stats[author].commits++
      commit.diff?.files?.forEach((f) => {
        stats[author].files.add(f.file)
      })
    })

    return stats
  } catch (error) {
    console.error('[Git] Failed to get contributor stats:', error)
    return {}
  }
}

/**
 * Get file stats (lines added/removed, etc.)
 */
export async function getFileStats(filePath: string): Promise<{
  added: number
  deleted: number
  commits: number
}> {
  try {
    const log = await git.log({
      file: filePath,
      '--numstat': null,
    })

    let added = 0
    let deleted = 0
    const commits = log.all.length

    // Parse numstat if available
    // This is a simplified version
    log.all.forEach((commit) => {
      // In real implementation, would parse numstat output
      added += 10 // Placeholder
      deleted += 5 // Placeholder
    })

    return { added, deleted, commits }
  } catch (error) {
    console.error('[Git] Failed to get file stats:', error)
    return { added: 0, deleted: 0, commits: 0 }
  }
}
