'use client'

import {TeamSeasonSelect} from '@/components/teams/team-season-select'
import {Button} from '@/components/ui/button'
import {Tabs, TabsContent, TabsList, TabsTrigger} from '@/components/ui/tabs'
import {type TeamStatRow, type TeamStatsResponse, teamStatsHref} from '@/lib/team-stats-api'
import {cn} from '@/lib/utils'
import Image from 'next/image'
import Link from 'next/link'
import {useMemo, useState} from 'react'

type StatKey = Exclude<keyof TeamStatRow, 'id' | 'name' | 'abbreviation' | 'logo'>
type SortColumn = StatKey | 'name'
type SortDirection = 'asc' | 'desc'
type StatFormat = 'integer' | 'number' | 'percent' | 'rate'

type StatColumn = {
  key: StatKey
  label: string
  title: string
  format: StatFormat
  signed?: boolean
}

type StatGroup = {
  id: string
  label: string
  columns: StatColumn[]
}

const GROUPS: StatGroup[] = [
  {
    id: 'ratings',
    label: 'Ratings',
    columns: [
      {key: 'gp', label: 'GP', title: 'Games played', format: 'integer'},
      {key: 'off', label: 'OFF', title: 'Offensive rating', format: 'number'},
      {key: 'def', label: 'DEF', title: 'Defensive rating', format: 'number'},
      {key: 'net', label: 'NET', title: 'Net rating', format: 'number', signed: true},
      {key: 'pace', label: 'PACE', title: 'Pace', format: 'number'},
      {key: 'topg', label: 'TOPG', title: 'Turnovers per game', format: 'number'},
      {key: 'pts', label: 'PTS', title: 'Points per game', format: 'number'},
      {key: 'oppPts', label: 'OPP PTS', title: 'Opponent points per game', format: 'number'}
    ]
  },
  {
    id: 'offense',
    label: 'Offense',
    columns: [
      {key: 'fgm', label: 'FGM', title: 'Field goals made per game', format: 'number'},
      {key: 'fga', label: 'FGA', title: 'Field goals attempted per game', format: 'number'},
      {key: 'fgPct', label: 'FG%', title: 'Field goal percentage', format: 'percent'},
      {key: 'threePm', label: '3PM', title: '3-pointers made per game', format: 'number'},
      {key: 'threePa', label: '3PA', title: '3-pointers attempted per game', format: 'number'},
      {key: 'threePct', label: '3P%', title: '3-point percentage', format: 'percent'},
      {key: 'ftm', label: 'FTM', title: 'Free throws made per game', format: 'number'},
      {key: 'fta', label: 'FTA', title: 'Free throws attempted per game', format: 'number'},
      {key: 'ftPct', label: 'FT%', title: 'Free throw percentage', format: 'percent'},
      {key: 'oreb', label: 'OR', title: 'Offensive rebounds per game', format: 'number'},
      {key: 'orPct', label: 'OR%', title: 'Offensive rebound percentage', format: 'percent'},
      {key: 'ast', label: 'AST', title: 'Assists per game', format: 'number'},
      {key: 'astTo', label: 'AST/TO', title: 'Assist to turnover ratio', format: 'number'},
      {key: 'scEff', label: 'SC-EFF', title: 'Scoring efficiency', format: 'rate'},
      {key: 'shEff', label: 'SH-EFF', title: 'Shooting efficiency', format: 'rate'}
    ]
  },
  {
    id: 'defense',
    label: 'Defense',
    columns: [
      {key: 'dr', label: 'DR', title: 'Defensive rebounds per game', format: 'number'},
      {key: 'reb', label: 'REB', title: 'Rebounds per game', format: 'number'},
      {key: 'stl', label: 'STL', title: 'Steals per game', format: 'number'},
      {key: 'blk', label: 'BLK', title: 'Blocks per game', format: 'number'},
      {key: 'pf', label: 'PF', title: 'Fouls per game', format: 'number'}
    ]
  },
  {
    id: 'differential',
    label: 'Differential',
    columns: [
      {key: 'ptsDiff', label: 'PTS+/-', title: 'Points per game differential', format: 'number', signed: true},
      {key: 'fgPctDiff', label: 'FG%+/-', title: 'Field goal percentage differential', format: 'percent', signed: true},
      {key: 'threePctDiff', label: '3P%+/-', title: '3-point percentage differential', format: 'percent', signed: true},
      {key: 'ftPctDiff', label: 'FT%+/-', title: 'Free throw percentage differential', format: 'percent', signed: true},
      {
        key: 'orDiff',
        label: 'OR+/-',
        title: 'Offensive rebounds per game differential',
        format: 'number',
        signed: true
      },
      {
        key: 'drDiff',
        label: 'DR+/-',
        title: 'Defensive rebounds per game differential',
        format: 'number',
        signed: true
      },
      {key: 'rebDiff', label: 'REB+/-', title: 'Rebounds per game differential', format: 'number', signed: true},
      {key: 'astDiff', label: 'AST+/-', title: 'Assists per game differential', format: 'number', signed: true},
      {key: 'toDiff', label: 'TO+/-', title: 'Turnovers per game differential', format: 'number', signed: true},
      {key: 'stlDiff', label: 'STL+/-', title: 'Steals per game differential', format: 'number', signed: true},
      {key: 'blkDiff', label: 'BLK+/-', title: 'Blocks per game differential', format: 'number', signed: true},
      {key: 'pfDiff', label: 'PF+/-', title: 'Fouls per game differential', format: 'number', signed: true}
    ]
  }
]

function formatStat(value: number | null, format: StatFormat): string {
  if (value == null) return '–'
  if (format === 'integer') return String(Math.round(value))
  if (format === 'percent') return `${value.toFixed(1)}%`
  if (format === 'rate') return value.toFixed(3)
  return value.toFixed(1)
}

function valueClass(column: StatColumn, value: number | null): string | undefined {
  if (!column.signed || value == null || value >= 0) return undefined
  return 'text-destructive'
}

export function TeamStatsFilters({data}: {data: TeamStatsResponse}) {
  return (
    <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
      <TeamSeasonSelect
        season={data.season}
        currentSeason={data.currentSeason}
      />
      <nav
        aria-label='Season type'
        className='bg-card flex w-full gap-1 rounded-lg border p-1 sm:w-auto'
      >
        {(['regular', 'playoffs'] as const).map(seasonType => (
          <Link
            key={seasonType}
            href={teamStatsHref({season: data.season, seasonType})}
            aria-current={data.seasonType === seasonType ? 'page' : undefined}
            className={cn(
              'flex min-h-11 flex-1 items-center justify-center rounded-md px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 sm:flex-none',
              data.seasonType === seasonType
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            {seasonType === 'regular' ? 'Regular' : 'Playoffs'}
          </Link>
        ))}
      </nav>
    </div>
  )
}

export function TeamStatsBoard({data}: {data: TeamStatsResponse}) {
  const [groupId, setGroupId] = useState(GROUPS[0].id)
  const [sortColumn, setSortColumn] = useState<SortColumn>('net')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  const group = GROUPS.find(item => item.id === groupId) ?? GROUPS[0]

  const teams = useMemo(() => {
    const rows = [...data.teams]
    rows.sort((left, right) => compareTeams(left, right, sortColumn, sortDirection))
    return rows
  }, [data.teams, sortColumn, sortDirection])

  function handleSort(column: SortColumn) {
    if (sortColumn === column) {
      setSortDirection(current => (current === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortColumn(column)
    setSortDirection(column === 'name' ? 'asc' : 'desc')
  }

  function selectGroup(nextGroupId: string) {
    const nextGroup = GROUPS.find(item => item.id === nextGroupId)
    if (!nextGroup) return
    setGroupId(nextGroup.id)
    const keepsSort = nextGroup.columns.some(column => column.key === sortColumn)
    if (!keepsSort) {
      setSortColumn(nextGroup.columns[0].key)
      setSortDirection('desc')
    }
  }

  return (
    <div className='flex flex-col gap-5'>
      <TeamStatsFilters data={data} />
      {teams.length === 0 ? (
        <p className='text-muted-foreground rounded-xl border border-dashed px-4 py-6 text-sm'>
          No team statistics for this season yet.
        </p>
      ) : (
        <Tabs
          value={groupId}
          onValueChange={value => selectGroup(String(value))}
          className='min-w-0 gap-4'
        >
          <TabsList className='h-auto w-full flex-wrap sm:w-fit'>
            {GROUPS.map(item => (
              <TabsTrigger
                key={item.id}
                value={item.id}
                className='flex-1 sm:flex-none'
              >
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent
            value={group.id}
            className='min-w-0'
          >
            <GroupView
              group={group}
              teams={teams}
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onSort={handleSort}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}

function GroupView({
  group,
  teams,
  sortColumn,
  sortDirection,
  onSort
}: {
  group: StatGroup
  teams: TeamStatRow[]
  sortColumn: SortColumn
  sortDirection: SortDirection
  onSort: (column: SortColumn) => void
}) {
  const highlighted = group.columns.find(column => column.key === sortColumn)

  return (
    <div className='flex flex-col gap-3'>
      <div className='flex items-center gap-2 md:hidden'>
        <label
          htmlFor='team-stats-sort'
          className='text-muted-foreground shrink-0 text-sm'
        >
          Sort by
        </label>
        <select
          id='team-stats-sort'
          value={sortColumn}
          onChange={event => onSort(event.target.value as SortColumn)}
          className='bg-background border-border text-foreground min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm'
        >
          <option value='name'>Team{sortColumn === 'name' ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}</option>
          {group.columns.map(column => (
            <option
              key={column.key}
              value={column.key}
            >
              {column.label}
              {sortColumn === column.key ? (sortDirection === 'asc' ? ' ↑' : ' ↓') : ''}
            </option>
          ))}
        </select>
        <Button
          type='button'
          size='sm'
          variant='outline'
          className='shrink-0 px-2.5'
          aria-label={`Sort ${sortDirection === 'asc' ? 'descending' : 'ascending'}`}
          onClick={() => onSort(sortColumn)}
        >
          {sortDirection === 'asc' ? '↑' : '↓'}
        </Button>
      </div>

      <div className='grid gap-3 md:hidden'>
        {teams.map((team, index) => (
          <article
            key={team.id}
            className='bg-card border-border rounded-xl border p-3'
          >
            <div className='flex items-center gap-2'>
              <span className='text-muted-foreground w-6 shrink-0 text-sm tabular-nums'>{index + 1}</span>
              <TeamIdentity team={team} />
            </div>
            {highlighted ? (
              <div className='bg-muted/40 mt-3 rounded-md px-3 py-2 text-center'>
                <p className='text-muted-foreground text-[10px] font-medium tracking-wide uppercase'>
                  {highlighted.label}
                </p>
                <p
                  className={cn(
                    'mt-0.5 text-lg font-semibold tabular-nums',
                    valueClass(highlighted, team[highlighted.key])
                  )}
                >
                  {formatStat(team[highlighted.key], highlighted.format)}
                </p>
              </div>
            ) : null}
            <dl className='mt-3 grid grid-cols-4 gap-2'>
              {group.columns
                .filter(column => column.key !== highlighted?.key)
                .map(column => (
                  <div
                    key={column.key}
                    className='text-center'
                  >
                    <dt className='text-muted-foreground text-[10px] font-medium tracking-wide uppercase'>
                      {column.label}
                    </dt>
                    <dd
                      className={cn(
                        'text-card-foreground mt-0.5 text-sm font-medium tabular-nums',
                        valueClass(column, team[column.key])
                      )}
                    >
                      {formatStat(team[column.key], column.format)}
                    </dd>
                  </div>
                ))}
            </dl>
          </article>
        ))}
      </div>

      <div className='bg-card border-border hidden min-w-0 overflow-x-auto rounded-xl border md:block'>
        <table className='w-full border-separate border-spacing-0 text-left text-sm'>
          <caption className='sr-only'>Team season statistics</caption>
          <thead className='text-muted-foreground'>
            <tr>
              <th
                scope='col'
                className='bg-card border-border sticky left-0 z-20 w-12 border-b px-2 py-2 text-right text-xs font-medium'
              >
                <abbr
                  title='Rank'
                  className='no-underline'
                >
                  #
                </abbr>
              </th>
              <th
                scope='col'
                aria-sort={ariaSort(sortColumn === 'name', sortDirection)}
                className='bg-card border-border sticky left-12 z-10 min-w-44 border-r border-b px-3 py-2 text-left font-medium'
              >
                <SortButton
                  label='Team'
                  active={sortColumn === 'name'}
                  direction={sortDirection}
                  align='start'
                  onClick={() => onSort('name')}
                />
              </th>
              {group.columns.map(column => (
                <th
                  key={column.key}
                  scope='col'
                  aria-sort={ariaSort(sortColumn === column.key, sortDirection)}
                  className='border-border border-b px-2 py-2 text-right text-xs font-medium'
                >
                  <SortButton
                    label={column.label}
                    title={column.title}
                    active={sortColumn === column.key}
                    direction={sortDirection}
                    onClick={() => onSort(column.key)}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {teams.map((team, index) => (
              <tr
                key={team.id}
                className='text-card-foreground'
              >
                <td className='bg-card text-muted-foreground border-border sticky left-0 z-20 w-12 border-b px-2 py-2 text-right tabular-nums'>
                  {index + 1}
                </td>
                <th
                  scope='row'
                  className='bg-card border-border sticky left-12 z-10 border-r border-b px-3 py-2 text-left font-medium'
                >
                  <TeamIdentity team={team} />
                </th>
                {group.columns.map(column => (
                  <td
                    key={column.key}
                    className={cn(
                      'border-border border-b px-2 py-2 text-right whitespace-nowrap tabular-nums',
                      valueClass(column, team[column.key])
                    )}
                  >
                    {formatStat(team[column.key], column.format)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function TeamIdentity({team}: {team: TeamStatRow}) {
  return (
    <Link
      href={`/teams/${team.id}`}
      className='hover:text-foreground flex min-w-0 items-center gap-2'
    >
      {team.logo ? (
        <Image
          src={team.logo}
          alt=''
          width={28}
          height={28}
          className='h-7 w-7 shrink-0 object-contain'
        />
      ) : (
        <span className='bg-muted h-7 w-7 shrink-0 rounded-full' />
      )}
      <span className='truncate'>{team.name}</span>
    </Link>
  )
}

function SortButton({
  label,
  title,
  active,
  direction,
  align = 'end',
  onClick
}: {
  label: string
  title?: string
  active: boolean
  direction: SortDirection
  align?: 'start' | 'end'
  onClick: () => void
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      className={cn(
        'hover:text-foreground inline-flex items-center gap-1 transition-colors',
        align === 'end' && 'w-full justify-end'
      )}
    >
      {title ? (
        <abbr
          title={title}
          className='no-underline'
        >
          {label}
        </abbr>
      ) : (
        label
      )}
      {active ? <span aria-hidden='true'>{direction === 'asc' ? '↑' : '↓'}</span> : null}
    </button>
  )
}

function ariaSort(active: boolean, direction: SortDirection): 'ascending' | 'descending' | 'none' {
  if (!active) return 'none'
  return direction === 'asc' ? 'ascending' : 'descending'
}

function compareTeams(left: TeamStatRow, right: TeamStatRow, column: SortColumn, direction: SortDirection): number {
  if (column === 'name') {
    const comparison = left.name.localeCompare(right.name)
    return direction === 'asc' ? comparison : -comparison
  }

  const leftValue = left[column]
  const rightValue = right[column]
  if (leftValue == null && rightValue == null) return left.name.localeCompare(right.name)
  if (leftValue == null) return 1
  if (rightValue == null) return -1

  const comparison = leftValue - rightValue
  if (comparison === 0) return left.name.localeCompare(right.name)
  return direction === 'asc' ? comparison : -comparison
}
