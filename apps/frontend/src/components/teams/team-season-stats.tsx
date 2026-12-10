'use client'

import {type PlayerStatsColumn, PlayerStatsTable} from '@/components/stats/player-stats-table'
import {Button} from '@/components/ui/button'
import {getPlayerHref} from '@/lib/players-api'
import {type SeasonType, type TeamSeasonStatPlayer, type TeamSeasonStatsResponse} from '@/lib/teams-api'
import Image from 'next/image'
import Link from 'next/link'
import {useState} from 'react'

type StatId = keyof Pick<
  TeamSeasonStatPlayer,
  'gp' | 'min' | 'pts' | 'reb' | 'ast' | 'stl' | 'blk' | 'tov' | 'fgPct' | 'threePointPct' | 'freeThrowPct'
>

const DEFAULT_SORT = {columnId: 'pts', direction: 'desc' as const}

const STATS: Array<{id: StatId; label: string; format: (value: number) => string}> = [
  {id: 'gp', label: 'GP', format: formatStat},
  {id: 'min', label: 'MIN', format: formatStat},
  {id: 'pts', label: 'PTS', format: formatStat},
  {id: 'reb', label: 'REB', format: formatStat},
  {id: 'ast', label: 'AST', format: formatStat},
  {id: 'stl', label: 'STL', format: formatStat},
  {id: 'blk', label: 'BLK', format: formatStat},
  {id: 'tov', label: 'TO', format: formatStat},
  {id: 'fgPct', label: 'FG%', format: formatPct},
  {id: 'threePointPct', label: '3P%', format: formatPct},
  {id: 'freeThrowPct', label: 'FT%', format: formatPct}
]

const COLUMNS: PlayerStatsColumn<TeamSeasonStatPlayer>[] = STATS.map(stat => ({
  id: stat.id,
  label: stat.label,
  getSortValue: player => player[stat.id],
  render: player => stat.format(player[stat.id])
}))

type TeamSeasonStatsProps = {
  regularStats: TeamSeasonStatsResponse
  playoffStats: TeamSeasonStatsResponse
  teamId?: string
}

export function TeamSeasonStats({regularStats, playoffStats, teamId}: TeamSeasonStatsProps) {
  const [seasonType, setSeasonType] = useState<SeasonType>('regular')

  const showPlayoffs = playoffStats.participated || regularStats.seasonComplete
  const stats = seasonType === 'regular' || !showPlayoffs ? regularStats : playoffStats
  const showEmptyPlayoffs = showPlayoffs && seasonType === 'playoffs' && !playoffStats.participated
  const showStats = !showEmptyPlayoffs

  return (
    <section className='bg-card border-border min-w-0 rounded-xl border p-3 sm:p-5'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4'>
        <h2 className='text-card-foreground text-lg font-semibold sm:text-xl'>
          {regularStats.seasonLabel} Season Stats
        </h2>

        {showPlayoffs ? (
          <div className='bg-background border-border flex w-full rounded-lg border p-0.5 sm:w-auto'>
            <Button
              type='button'
              size='sm'
              variant={seasonType === 'regular' ? 'default' : 'ghost'}
              className='flex-1 rounded-md sm:flex-none'
              onClick={() => setSeasonType('regular')}
            >
              Regular
            </Button>
            <Button
              type='button'
              size='sm'
              variant={seasonType === 'playoffs' ? 'default' : 'ghost'}
              className='flex-1 rounded-md sm:flex-none'
              onClick={() => setSeasonType('playoffs')}
            >
              Playoffs
            </Button>
          </div>
        ) : null}
      </div>

      {showEmptyPlayoffs ? (
        <p className='text-muted-foreground mt-4 rounded-lg border border-dashed px-4 py-6 text-sm'>
          This team did not qualify for the playoffs in {playoffStats.seasonLabel}.
        </p>
      ) : null}

      {showStats ? (
        <PlayerStatsTable
          rows={stats.players}
          columns={COLUMNS}
          renderPlayer={player => (
            <PlayerCell
              player={player}
              teamId={teamId}
            />
          )}
          playerSortValue={player => player.fullName}
          defaultSort={DEFAULT_SORT}
          label='Season player statistics'
          className='mt-4'
        />
      ) : null}
    </section>
  )
}

function PlayerCell({player, teamId}: {player: TeamSeasonStatPlayer; teamId?: string}) {
  const content = (
    <>
      {player.headshot ? (
        <Image
          src={player.headshot}
          alt={player.fullName}
          width={40}
          height={40}
          className='h-9 w-9 shrink-0 rounded-full object-cover sm:h-10 sm:w-10'
        />
      ) : (
        <div className='bg-muted h-9 w-9 shrink-0 rounded-full sm:h-10 sm:w-10' />
      )}
      <div className='min-w-0'>
        <p className='truncate font-medium'>{player.fullName}</p>
        <p className='text-muted-foreground truncate text-xs'>
          {player.position ?? '-'}
          {player.jersey ? ` · #${player.jersey}` : ''}
        </p>
      </div>
    </>
  )

  if (!teamId) {
    return <div className='flex min-w-0 items-center gap-2 sm:gap-3'>{content}</div>
  }

  return (
    <Link
      href={getPlayerHref(player.id, teamId)}
      className='hover:text-foreground focus-visible:ring-ring/50 flex min-w-0 items-center gap-2 rounded-sm outline-none focus-visible:ring-3 sm:gap-3'
    >
      {content}
    </Link>
  )
}

function formatStat(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

function formatPct(value: number): string {
  return `${value.toFixed(1)}%`
}
