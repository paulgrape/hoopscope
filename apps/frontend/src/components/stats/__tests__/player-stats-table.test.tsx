import {type PlayerStatsColumn, PlayerStatsTable} from '@/components/stats/player-stats-table'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it} from 'vitest'

type Row = {
  id: string
  name: string
  points: number
  rebounds: number | null
  group?: string
}

const ROWS: Row[] = [
  {id: '1', name: 'Anthony Davis', points: 20, rebounds: 4, group: 'starters'},
  {id: '2', name: 'LeBron James', points: 24, rebounds: null, group: 'starters'},
  {id: '3', name: 'Austin Reaves', points: 24, rebounds: 9, group: 'bench'}
]

const COLUMNS: PlayerStatsColumn<Row>[] = [
  {id: 'pts', label: 'PTS', getSortValue: row => row.points, render: row => row.points},
  {id: 'reb', label: 'REB', getSortValue: row => row.rebounds, render: row => row.rebounds ?? '—'}
]

const GROUPS = [
  {id: 'starters', label: 'Starters'},
  {id: 'bench', label: 'Bench'}
]

function playerNames() {
  return screen.getAllByRole('rowheader').map(cell => cell.textContent?.trim())
}

function renderTable({
  clearSort = true,
  defaultSort = null
}: {
  clearSort?: boolean
  defaultSort?: {columnId: string; direction: 'asc' | 'desc'} | null
} = {}) {
  return render(
    <PlayerStatsTable
      rows={ROWS}
      columns={COLUMNS}
      groups={GROUPS}
      renderPlayer={row => row.name}
      playerSortValue={row => row.name}
      defaultSort={defaultSort}
      clearSort={clearSort}
      label='Player statistics'
    />
  )
}

describe('PlayerStatsTable', () => {
  it('keeps the incoming order and shows group labels', () => {
    renderTable()

    expect(screen.getByRole('region', {name: 'Player statistics'})).toHaveAttribute('tabindex', '0')
    expect(screen.getByText('Starters')).toBeInTheDocument()
    expect(screen.getByText('Bench')).toBeInTheDocument()
    expect(playerNames()).toEqual(['Anthony Davis', 'LeBron James', 'Austin Reaves'])
    expect(screen.getByRole('columnheader', {name: 'PTS'})).toHaveAttribute('aria-sort', 'none')
    expect(screen.getByRole('button', {name: 'Sort by PTS, descending'})).toBeInTheDocument()
  })

  it('sorts from a header, announces the direction, and hides groups until the third tap', async () => {
    renderTable()

    await userEvent.click(screen.getByRole('button', {name: 'Sort by PTS, descending'}))

    expect(playerNames()).toEqual(['Austin Reaves', 'LeBron James', 'Anthony Davis'])
    expect(screen.queryByText('Starters')).not.toBeInTheDocument()
    expect(screen.queryByText('Bench')).not.toBeInTheDocument()
    expect(screen.getByRole('columnheader', {name: 'PTS'})).toHaveAttribute('aria-sort', 'descending')

    await userEvent.click(screen.getByRole('button', {name: 'Sort by PTS, ascending'}))

    expect(playerNames()).toEqual(['Anthony Davis', 'Austin Reaves', 'LeBron James'])
    expect(screen.getByRole('columnheader', {name: 'PTS'})).toHaveAttribute('aria-sort', 'ascending')
    expect(screen.getByRole('button', {name: 'Restore lineup order'})).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: 'Restore lineup order'}))

    expect(playerNames()).toEqual(['Anthony Davis', 'LeBron James', 'Austin Reaves'])
    expect(screen.getByText('Starters')).toBeInTheDocument()
    expect(screen.getByText('Bench')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', {name: 'PTS'})).toHaveAttribute('aria-sort', 'none')
  })

  it('sorts the player column from A to Z on the first tap', async () => {
    renderTable()

    await userEvent.click(screen.getByRole('button', {name: 'Sort by Player, ascending'}))

    expect(playerNames()).toEqual(['Anthony Davis', 'Austin Reaves', 'LeBron James'])
    expect(screen.getByRole('columnheader', {name: 'Player'})).toHaveAttribute('aria-sort', 'ascending')
    expect(screen.getByRole('button', {name: 'Sort by Player, descending'})).toBeInTheDocument()
    expect(screen.queryByText('Starters')).not.toBeInTheDocument()
  })

  it('keeps empty values last when sorting either way', async () => {
    renderTable()

    await userEvent.click(screen.getByRole('button', {name: 'Sort by REB, descending'}))

    expect(playerNames()).toEqual(['Austin Reaves', 'Anthony Davis', 'LeBron James'])

    await userEvent.click(screen.getByRole('button', {name: 'Sort by REB, ascending'}))

    expect(playerNames()).toEqual(['Anthony Davis', 'Austin Reaves', 'LeBron James'])
  })

  it('only flips direction when the table has no lineup order to restore', async () => {
    renderTable({clearSort: false, defaultSort: {columnId: 'pts', direction: 'desc'}})

    expect(screen.queryByText('Starters')).not.toBeInTheDocument()
    expect(playerNames()).toEqual(['Austin Reaves', 'LeBron James', 'Anthony Davis'])
    expect(screen.getByRole('columnheader', {name: 'PTS'})).toHaveAttribute('aria-sort', 'descending')

    await userEvent.click(screen.getByRole('button', {name: 'Sort by PTS, ascending'}))

    expect(playerNames()).toEqual(['Anthony Davis', 'Austin Reaves', 'LeBron James'])

    await userEvent.click(screen.getByRole('button', {name: 'Sort by PTS, descending'}))

    expect(playerNames()).toEqual(['Austin Reaves', 'LeBron James', 'Anthony Davis'])
    expect(screen.queryByText('Starters')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', {name: 'Restore lineup order'})).not.toBeInTheDocument()
  })
})
