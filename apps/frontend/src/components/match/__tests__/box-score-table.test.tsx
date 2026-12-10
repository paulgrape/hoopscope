import {type BoxScoreLine, BoxScoreTable} from '@/components/match/box-score-table'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it} from 'vitest'

function makeLine(overrides: Partial<BoxScoreLine> & {id: string; name: string}): BoxScoreLine {
  return {
    href: null,
    meta: null,
    starter: false,
    minutes: '20',
    points: 0,
    rebounds: 0,
    assists: 0,
    steals: 0,
    blocks: 0,
    turnovers: 0,
    fouls: 0,
    fieldGoals: '0-0',
    threePointers: '0-0',
    freeThrows: '0-0',
    ...overrides
  }
}

const LINES: BoxScoreLine[] = [
  makeLine({id: '1', name: 'Anthony Davis', starter: true, minutes: '36', points: 20, rebounds: 4, assists: 2}),
  makeLine({
    id: '2',
    name: 'LeBron James',
    starter: true,
    minutes: '34',
    points: 24,
    rebounds: 12,
    assists: 9,
    turnovers: 3,
    fieldGoals: '9-18',
    threePointers: '2-6'
  }),
  makeLine({id: '3', name: 'Austin Reaves', minutes: '18', points: 8, rebounds: 9, assists: 1})
]

function playerOrder() {
  return screen.getAllByRole('rowheader').map(cell => cell.textContent?.trim())
}

describe('BoxScoreTable', () => {
  it('keeps the given order and splits players into starters and bench', () => {
    render(
      <BoxScoreTable
        lines={LINES}
        emptyMessage='No box score yet.'
        showLineupGroups
      />
    )

    expect(screen.getByText('Starters')).toBeInTheDocument()
    expect(screen.getByText('Bench')).toBeInTheDocument()
    expect(playerOrder()).toEqual(['Anthony Davis', 'LeBron James', 'Austin Reaves'])
  })

  it('omits the lineup groups when the caller has no starter information', () => {
    render(
      <BoxScoreTable
        lines={LINES.map(line => ({...line, starter: false}))}
        emptyMessage='No box score yet.'
      />
    )

    expect(screen.queryByText('Starters')).not.toBeInTheDocument()
    expect(screen.queryByText('Bench')).not.toBeInTheDocument()
  })

  it('shows the full stat line without a per-player toggle', () => {
    render(
      <BoxScoreTable
        lines={LINES}
        emptyMessage='No box score yet.'
      />
    )

    expect(screen.getByText('9-18')).toBeInTheDocument()
    expect(screen.getByText('2-6')).toBeInTheDocument()
    expect(screen.getByRole('columnheader', {name: /FG/})).toBeInTheDocument()
    expect(screen.getByRole('columnheader', {name: /PF/})).toBeInTheDocument()
    expect(screen.queryByRole('button', {name: /more stats/i})).not.toBeInTheDocument()
  })

  it('sorts by points and restores starters and bench on the third tap', async () => {
    render(
      <BoxScoreTable
        lines={LINES}
        emptyMessage='No box score yet.'
        showLineupGroups
      />
    )

    await userEvent.click(screen.getByRole('button', {name: 'Sort by PTS, descending'}))

    expect(playerOrder()).toEqual(['LeBron James', 'Anthony Davis', 'Austin Reaves'])
    expect(screen.queryByText('Starters')).not.toBeInTheDocument()
    expect(screen.queryByText('Bench')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', {name: 'Sort by PTS, ascending'}))
    await userEvent.click(screen.getByRole('button', {name: 'Restore lineup order'}))

    expect(playerOrder()).toEqual(['Anthony Davis', 'LeBron James', 'Austin Reaves'])
    expect(screen.getByText('Starters')).toBeInTheDocument()
    expect(screen.getByText('Bench')).toBeInTheDocument()
  })

  it('sorts shot lines by percentage and leaves zero attempts last', async () => {
    render(
      <BoxScoreTable
        lines={[
          makeLine({id: 'a', name: 'High Percentage', fieldGoals: '1-2'}),
          makeLine({id: 'b', name: 'Low Percentage', fieldGoals: '1-10'}),
          makeLine({id: 'c', name: 'No Attempts', fieldGoals: '0-0'})
        ]}
        emptyMessage='No box score yet.'
      />
    )

    await userEvent.click(screen.getByRole('button', {name: 'Sort by FG, descending'}))

    expect(playerOrder()).toEqual(['High Percentage', 'Low Percentage', 'No Attempts'])

    await userEvent.click(screen.getByRole('button', {name: 'Sort by FG, ascending'}))

    expect(playerOrder()).toEqual(['Low Percentage', 'High Percentage', 'No Attempts'])
  })

  it('sorts minutes from a clock or a count and leaves a non-numeric value last', async () => {
    render(
      <BoxScoreTable
        lines={[
          makeLine({id: 'a', name: 'Long', minutes: '36'}),
          makeLine({id: 'b', name: 'Short Clock', minutes: '12:30'}),
          makeLine({id: 'c', name: 'Did Not Play', minutes: 'DNP'})
        ]}
        emptyMessage='No box score yet.'
      />
    )

    await userEvent.click(screen.getByRole('button', {name: 'Sort by MIN, descending'}))

    expect(playerOrder()).toEqual(['Long', 'Short Clock', 'Did Not Play'])

    await userEvent.click(screen.getByRole('button', {name: 'Sort by MIN, ascending'}))

    expect(playerOrder()).toEqual(['Short Clock', 'Long', 'Did Not Play'])
  })

  it('hides the minutes column when minutes are unavailable', () => {
    render(
      <BoxScoreTable
        lines={LINES}
        emptyMessage='No box score yet.'
        showMinutes={false}
      />
    )

    expect(screen.queryByRole('columnheader', {name: 'MIN'})).not.toBeInTheDocument()
  })

  it('renders the empty message instead of a table', () => {
    render(
      <BoxScoreTable
        lines={[]}
        emptyMessage='No box score yet.'
      />
    )

    expect(screen.getByText('No box score yet.')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
})
