'use client'

import {cn} from '@/lib/utils'
import {type ReactNode, useState} from 'react'

const PLAYER_COLUMN_ID = 'player'

type SortDirection = 'asc' | 'desc'
type ColumnKind = 'number' | 'text'

export type PlayerStatsSort = {
  columnId: string
  direction: SortDirection
}

export type PlayerStatsGroup = {
  id: string
  label: string
}

export type PlayerStatsRow = {
  id: string
  group?: string | null
}

export type PlayerStatsColumn<Row> = {
  id: string
  label: string
  title?: string
  getSortValue: (row: Row) => number | string | null
  render: (row: Row) => ReactNode
  headerClassName?: string
  cellClassName?: string
}

type PlayerStatsTableProps<Row extends PlayerStatsRow> = {
  rows: Row[]
  columns: PlayerStatsColumn<Row>[]
  renderPlayer: (row: Row) => ReactNode
  playerSortValue: (row: Row) => string
  groups?: PlayerStatsGroup[]
  defaultSort?: PlayerStatsSort | null
  clearSort?: boolean
  caption?: string
  label: string
  className?: string
}

export function PlayerStatsTable<Row extends PlayerStatsRow>({
  rows,
  columns,
  renderPlayer,
  playerSortValue,
  groups,
  defaultSort = null,
  clearSort = false,
  caption,
  label,
  className
}: PlayerStatsTableProps<Row>) {
  const [sort, setSort] = useState<PlayerStatsSort | null>(defaultSort)

  function selectColumn(columnId: string, kind: ColumnKind) {
    setSort(current => nextSort(current, columnId, kind, clearSort))
  }

  const sections = sort
    ? [{id: 'sorted', label: null, rows: orderRows(rows, columns, sort, playerSortValue)}]
    : groupRows(rows, groups)

  return (
    <div
      role='region'
      aria-label={label}
      // The scrollport has to be focusable so keyboard users can move the stat columns.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(
        'bg-card focus-visible:ring-ring/50 min-w-0 scrollbar-thin overflow-x-auto overscroll-x-contain rounded-xl outline-none focus-visible:ring-3',
        className
      )}
    >
      <table className='w-max min-w-full border-separate border-spacing-0 text-left text-sm'>
        {caption ? (
          <caption className='bg-muted/40 p-0 text-left font-semibold'>
            <span className='sticky left-0 inline-block px-3 py-2'>{caption}</span>
          </caption>
        ) : null}
        <thead className='text-muted-foreground'>
          <tr>
            <th
              scope='col'
              aria-sort={ariaSort(sort?.columnId === PLAYER_COLUMN_ID, sort?.direction)}
              className={cn(
                'bg-card border-border sticky left-0 z-1 border-r border-b p-0 text-left font-medium',
                sort?.columnId === PLAYER_COLUMN_ID && 'text-foreground'
              )}
            >
              <div className='w-40 sm:w-52'>
                <SortButton
                  label='Player'
                  name={nextSortName('Player', 'text', PLAYER_COLUMN_ID, sort, clearSort)}
                  active={sort?.columnId === PLAYER_COLUMN_ID}
                  direction={sort?.direction}
                  align='start'
                  className='px-3'
                  onClick={() => selectColumn(PLAYER_COLUMN_ID, 'text')}
                />
              </div>
            </th>
            {columns.map(column => (
              <th
                key={column.id}
                scope='col'
                aria-sort={ariaSort(sort?.columnId === column.id, sort?.direction)}
                className={cn(
                  'border-border min-w-12 border-b px-1 py-0 text-right font-medium whitespace-nowrap',
                  sort?.columnId === column.id && 'text-foreground',
                  column.headerClassName
                )}
              >
                <SortButton
                  label={column.label}
                  title={column.title}
                  name={nextSortName(column.label, 'number', column.id, sort, clearSort)}
                  active={sort?.columnId === column.id}
                  direction={sort?.direction}
                  align='end'
                  onClick={() => selectColumn(column.id, 'number')}
                />
              </th>
            ))}
          </tr>
        </thead>
        {sections.map(section => (
          <tbody key={section.id}>
            {section.label ? (
              <tr>
                <td
                  colSpan={1 + columns.length}
                  className='bg-muted text-muted-foreground border-border border-b px-0 py-0 text-left text-xs font-medium tracking-wider uppercase'
                >
                  <span className='sticky left-0 z-1 inline-block px-3 py-1.5'>{section.label}</span>
                </td>
              </tr>
            ) : null}
            {section.rows.map(row => (
              <tr key={row.id}>
                <th
                  scope='row'
                  className='bg-card border-border sticky left-0 z-1 border-r border-b p-0 text-left font-normal'
                >
                  <div className='w-40 px-3 py-2.5 sm:w-52'>{renderPlayer(row)}</div>
                </th>
                {columns.map(column => (
                  <td
                    key={column.id}
                    className={cn(
                      'border-border text-card-foreground min-w-12 border-b px-2 py-2.5 text-right whitespace-nowrap tabular-nums',
                      column.cellClassName
                    )}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  )
}

function SortButton({
  label,
  title,
  name,
  active,
  direction,
  align,
  className,
  onClick
}: {
  label: string
  title?: string
  name: string
  active: boolean
  direction?: SortDirection
  align: 'start' | 'end'
  className?: string
  onClick: () => void
}) {
  return (
    <button
      type='button'
      aria-label={name}
      onClick={onClick}
      className={cn(
        'hover:text-foreground focus-visible:ring-ring/50 inline-flex min-h-11 items-center gap-1 rounded-sm outline-none focus-visible:ring-3',
        align === 'end' ? 'w-full justify-end px-2' : 'justify-start',
        className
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

function nextSort(
  current: PlayerStatsSort | null,
  columnId: string,
  kind: ColumnKind,
  clearSort: boolean
): PlayerStatsSort | null {
  const first: SortDirection = kind === 'text' ? 'asc' : 'desc'
  const second: SortDirection = first === 'asc' ? 'desc' : 'asc'
  if (current?.columnId !== columnId) return {columnId, direction: first}
  if (current.direction === first) return {columnId, direction: second}
  if (clearSort) return null
  return {columnId, direction: first}
}

function nextSortName(
  label: string,
  kind: ColumnKind,
  columnId: string,
  sort: PlayerStatsSort | null,
  clearSort: boolean
): string {
  const first: SortDirection = kind === 'text' ? 'asc' : 'desc'
  const second: SortDirection = first === 'asc' ? 'desc' : 'asc'
  if (sort?.columnId === columnId && sort.direction === second && clearSort) return 'Restore lineup order'
  const next: SortDirection = sort?.columnId === columnId && sort.direction === first ? second : first
  return `Sort by ${label}, ${next === 'asc' ? 'ascending' : 'descending'}`
}

function ariaSort(active: boolean, direction: SortDirection | undefined): 'ascending' | 'descending' | 'none' {
  if (!active || !direction) return 'none'
  return direction === 'asc' ? 'ascending' : 'descending'
}

function isEmptySortValue(value: number | string | null | undefined): boolean {
  if (value == null) return true
  if (typeof value === 'number') return !Number.isFinite(value)
  return value === ''
}

function compareRows<Row extends PlayerStatsRow>(
  left: Row,
  right: Row,
  direction: SortDirection,
  getValue: (row: Row) => number | string | null,
  tieBreak: (row: Row) => string
): number {
  const nameOrder = tieBreak(left).localeCompare(tieBreak(right))
  const leftValue = getValue(left)
  const rightValue = getValue(right)
  if (isEmptySortValue(leftValue) && isEmptySortValue(rightValue)) return nameOrder
  if (isEmptySortValue(leftValue)) return 1
  if (isEmptySortValue(rightValue)) return -1

  const comparison =
    typeof leftValue === 'number' && typeof rightValue === 'number'
      ? leftValue - rightValue
      : String(leftValue).localeCompare(String(rightValue))
  if (comparison === 0) return nameOrder
  return direction === 'asc' ? comparison : -comparison
}

function orderRows<Row extends PlayerStatsRow>(
  rows: Row[],
  columns: PlayerStatsColumn<Row>[],
  sort: PlayerStatsSort,
  playerSortValue: (row: Row) => string
): Row[] {
  const getValue =
    sort.columnId === PLAYER_COLUMN_ID
      ? playerSortValue
      : columns.find(column => column.id === sort.columnId)?.getSortValue
  if (!getValue) return rows
  return [...rows].sort((left, right) => compareRows(left, right, sort.direction, getValue, playerSortValue))
}

function groupRows<Row extends PlayerStatsRow>(
  rows: Row[],
  groups: PlayerStatsGroup[] | undefined
): Array<{id: string; label: string | null; rows: Row[]}> {
  if (!groups || groups.length === 0) return [{id: 'all', label: null, rows}]

  const used = new Set<string>()
  const sections: Array<{id: string; label: string | null; rows: Row[]}> = groups
    .map(group => {
      const sectionRows = rows.filter(row => row.group === group.id)
      for (const row of sectionRows) used.add(row.id)
      return {id: group.id, label: group.label, rows: sectionRows}
    })
    .filter(section => section.rows.length > 0)
  const rest = rows.filter(row => !used.has(row.id))
  if (rest.length > 0) sections.push({id: 'rest', label: null, rows: rest})
  return sections
}
