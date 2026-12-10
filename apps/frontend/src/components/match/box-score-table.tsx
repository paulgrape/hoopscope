'use client'

import {type PlayerStatsColumn, PlayerStatsTable} from '@/components/stats/player-stats-table'
import Link from 'next/link'

export type BoxScoreLine = {
  id: string
  name: string
  href: string | null
  meta: string | null
  starter: boolean
  minutes: string | null
  points: number
  rebounds: number
  assists: number
  steals: number
  blocks: number
  turnovers: number
  fouls: number
  fieldGoals: string | null
  threePointers: string | null
  freeThrows: string | null
}

type BoxScoreRow = BoxScoreLine & {group: string | null}

const LINEUP_GROUPS = [
  {id: 'starters', label: 'Starters'},
  {id: 'bench', label: 'Bench'}
]

type BoxScoreTableProps = {
  lines: BoxScoreLine[]
  caption?: string
  emptyMessage: string
  showMinutes?: boolean
  showLineupGroups?: boolean
}

export function BoxScoreTable({
  lines,
  caption,
  emptyMessage,
  showMinutes = true,
  showLineupGroups = false
}: BoxScoreTableProps) {
  if (lines.length === 0) {
    return <p className='text-muted-foreground text-sm'>{emptyMessage}</p>
  }

  const rows: BoxScoreRow[] = lines.map(line => ({
    ...line,
    group: showLineupGroups ? (line.starter ? 'starters' : 'bench') : null
  }))

  return (
    <PlayerStatsTable
      rows={rows}
      columns={boxScoreColumns(showMinutes)}
      groups={showLineupGroups ? LINEUP_GROUPS : undefined}
      renderPlayer={line => <PlayerName line={line} />}
      playerSortValue={line => line.name}
      clearSort
      caption={caption}
      label={caption ? `${caption} player statistics` : 'Player statistics'}
      className='border-border rounded-xl border'
    />
  )
}

function boxScoreColumns(showMinutes: boolean): PlayerStatsColumn<BoxScoreRow>[] {
  const columns: PlayerStatsColumn<BoxScoreRow>[] = []
  if (showMinutes) {
    columns.push({
      id: 'min',
      label: 'MIN',
      getSortValue: line => minutesSortValue(line.minutes),
      render: line => line.minutes || '—'
    })
  }
  columns.push(
    countColumn('pts', 'PTS', line => line.points, 'text-foreground font-semibold'),
    countColumn('reb', 'REB', line => line.rebounds),
    countColumn('ast', 'AST', line => line.assists),
    splitColumn('fg', 'FG', line => line.fieldGoals),
    splitColumn('3pt', '3PT', line => line.threePointers),
    splitColumn('ft', 'FT', line => line.freeThrows),
    countColumn('stl', 'STL', line => line.steals),
    countColumn('blk', 'BLK', line => line.blocks),
    countColumn('to', 'TO', line => line.turnovers),
    countColumn('pf', 'PF', line => line.fouls)
  )
  return columns
}

function countColumn(
  id: string,
  label: string,
  value: (line: BoxScoreRow) => number,
  cellClassName?: string
): PlayerStatsColumn<BoxScoreRow> {
  return {id, label, getSortValue: value, render: value, cellClassName}
}

function splitColumn(
  id: string,
  label: string,
  value: (line: BoxScoreRow) => string | null
): PlayerStatsColumn<BoxScoreRow> {
  return {
    id,
    label,
    headerClassName: 'min-w-14',
    cellClassName: 'min-w-14',
    getSortValue: line => shotSplitSortValue(value(line)),
    render: line => value(line) || '—'
  }
}

function PlayerName({line}: {line: BoxScoreLine}) {
  const name = (
    <span className='flex min-w-0 items-baseline gap-1.5'>
      <span className='truncate font-medium'>{line.name}</span>
      {line.meta ? <span className='text-muted-foreground shrink-0 text-xs'>{line.meta}</span> : null}
    </span>
  )

  if (!line.href) return name

  return (
    <Link
      href={line.href}
      className='hover:text-foreground focus-visible:ring-ring/50 flex min-w-0 rounded-sm underline-offset-4 outline-none hover:underline focus-visible:ring-3'
    >
      {name}
    </Link>
  )
}

// Box scores report a minute count ("36") or a clock ("12:30"). Compare both as minutes.
function minutesSortValue(value: string | null): number | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed || trimmed === '—' || trimmed === '-') return null
  const [minutesText, secondsText] = trimmed.split(':')
  const minutes = Number(minutesText)
  if (!Number.isFinite(minutes)) return null
  if (secondsText == null) return minutes
  const seconds = Number(secondsText)
  if (!Number.isFinite(seconds)) return null
  return minutes + seconds / 60
}

// "9-18" sorts by shooting percentage. Zero attempts stay at the bottom.
function shotSplitSortValue(value: string | null): number | null {
  if (!value) return null
  const match = /^(\d+)\s*-\s*(\d+)$/.exec(value.trim())
  if (!match) return null
  const attempts = Number(match[2])
  if (attempts <= 0) return null
  return Number(match[1]) / attempts
}
