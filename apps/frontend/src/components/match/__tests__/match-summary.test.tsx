import {MatchSummary} from '@/components/match/match-summary'
import type {GameSummary, ScoreboardTeam} from '@/lib/games-api'
import {render, screen, within} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it, vi} from 'vitest'

vi.mock('next/image', () => ({
  default: ({alt, src}: {alt: string; src: string}) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={alt}
      src={src}
    />
  )
}))

function makeTeam(id: string, abbreviation: string, displayName: string, name: string): ScoreboardTeam {
  return {
    id,
    name,
    displayName,
    abbreviation,
    logo: null,
    color: null
  }
}

function makeSummary(overrides: Partial<GameSummary> = {}): GameSummary {
  return {
    id: 'game-1',
    name: 'Lakers at Celtics',
    shortName: 'LAL @ BOS',
    date: '2026-01-15T00:00:00.000Z',
    seasonType: null,
    status: 'final',
    statusDetail: 'Final',
    period: 4,
    clock: '0:00',
    venue: 'TD Garden',
    homeTeam: makeTeam('2', 'BOS', 'Boston Celtics', 'Celtics'),
    awayTeam: makeTeam('13', 'LAL', 'Los Angeles Lakers', 'Lakers'),
    homeScore: 110,
    awayScore: 104,
    periodScores: {
      home: [28, 27, 30, 25],
      away: [26, 24, 28, 26]
    },
    homeTotals: [{name: 'points', label: 'Points', displayValue: '110'}],
    awayTotals: [{name: 'points', label: 'Points', displayValue: '104'}],
    homePlayers: [
      {
        athleteId: '100',
        name: 'Jayson Tatum',
        shortName: 'J. Tatum',
        jersey: '0',
        position: 'F',
        starter: true,
        minutes: '36',
        points: 28,
        rebounds: 8,
        assists: 5,
        steals: 1,
        blocks: 0,
        turnovers: 2,
        fouls: 2,
        fieldGoals: '10-20',
        threePointers: '4-9',
        freeThrows: '4-4'
      }
    ],
    awayPlayers: [
      {
        athleteId: '200',
        name: 'LeBron James',
        shortName: 'L. James',
        jersey: '23',
        position: 'F',
        starter: true,
        minutes: '34',
        points: 24,
        rebounds: 7,
        assists: 9,
        steals: 1,
        blocks: 1,
        turnovers: 3,
        fouls: 1,
        fieldGoals: '9-18',
        threePointers: '2-6',
        freeThrows: '4-5'
      },
      {
        athleteId: '201',
        name: 'Austin Reaves',
        shortName: 'A. Reaves',
        jersey: '15',
        position: 'G',
        starter: false,
        minutes: '28',
        points: 12,
        rebounds: 10,
        assists: 4,
        steals: 0,
        blocks: 0,
        turnovers: 1,
        fouls: 3,
        fieldGoals: '5-11',
        threePointers: '1-4',
        freeThrows: '1-2'
      }
    ],
    leaders: [
      {
        category: 'points',
        displayName: 'Points',
        athleteId: '100',
        athleteName: 'Jayson Tatum',
        shortName: 'J. Tatum',
        headshot: null,
        teamId: '2',
        teamAbbreviation: 'BOS',
        value: '28',
        summary: null
      }
    ],
    ...overrides
  }
}

describe('MatchSummary', () => {
  it('renders scoreboard teams, scores, venue, and status', () => {
    render(<MatchSummary initialSummary={makeSummary()} />)

    expect(screen.getByText('TD Garden')).toBeInTheDocument()
    expect(screen.getByText('Final')).toBeInTheDocument()
    expect(screen.getByText('–')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.queryByText('at')).not.toBeInTheDocument()
    expect(screen.getAllByText('LAL').length).toBeGreaterThan(0)
    expect(screen.getAllByText('BOS').length).toBeGreaterThan(0)
    expect(screen.getAllByText('104').length).toBeGreaterThan(0)
    expect(screen.getAllByText('110').length).toBeGreaterThan(0)
    expect(screen.getByRole('link', {name: /Los Angeles Lakers/i})).toHaveAttribute('href', '/teams/13')
    expect(screen.getByRole('link', {name: /Boston Celtics/i})).toHaveAttribute('href', '/teams/2')
    expect(
      within(screen.getByRole('link', {name: /Los Angeles Lakers/i}))
        .getByText('104')
        .closest('[data-piece="score"]')
    ).not.toHaveClass('text-red-600')
  })

  it('hides scores for scheduled games', () => {
    render(
      <MatchSummary
        initialSummary={makeSummary({
          status: 'scheduled',
          statusDetail: '7:00 PM EDT',
          homeScore: null,
          awayScore: null,
          periodScores: {home: [], away: []},
          homePlayers: [],
          awayPlayers: [],
          homeTotals: [],
          awayTotals: [],
          leaders: []
        })}
      />
    )

    const start = new Intl.DateTimeFormat('en-US', {hour: 'numeric', minute: '2-digit'}).format(
      new Date('2026-01-15T00:00:00.000Z')
    )

    expect(screen.getByText(`Starts ${start}`)).toBeInTheDocument()
    expect(screen.queryByText('7:00 PM EDT')).not.toBeInTheDocument()
    expect(screen.getByText('vs')).toBeInTheDocument()
    expect(screen.queryByText('–')).not.toBeInTheDocument()
    expect(screen.queryByText('110')).not.toBeInTheDocument()
    expect(screen.queryByText('104')).not.toBeInTheDocument()
  })

  it('shows a live badge and the clock on the pill and the sticky bar', () => {
    render(
      <MatchSummary
        initialSummary={makeSummary({
          status: 'live',
          statusDetail: '6:44 - 4th',
          period: 4,
          clock: '6:44',
          homeScore: 91,
          awayScore: 114
        })}
      />
    )

    expect(screen.getByText('Live')).toBeInTheDocument()
    expect(screen.getAllByText('Q4 6:44')).toHaveLength(2)
    expect(screen.queryByText('6:44 - 4th · 6:44')).not.toBeInTheDocument()
    expect(screen.queryByText('6:44 - 4th')).not.toBeInTheDocument()
    expect(screen.getByText('–')).toBeInTheDocument()
    expect(
      within(screen.getByRole('link', {name: /Los Angeles Lakers/i}))
        .getByText('114')
        .closest('[data-piece="score"]')
    ).toHaveClass('text-red-600')
    expect(
      within(screen.getByRole('link', {name: /Boston Celtics/i}))
        .getByText('91')
        .closest('[data-piece="score"]')
    ).toHaveClass('text-red-600')
  })

  it('keeps a break label when the clock is stopped', () => {
    render(
      <MatchSummary
        initialSummary={makeSummary({
          status: 'live',
          statusDetail: 'Halftime',
          period: 2,
          clock: '0:00'
        })}
      />
    )

    expect(screen.getByText('Live')).toBeInTheDocument()
    expect(screen.getAllByText('Halftime')).toHaveLength(2)
    expect(screen.queryByText('Q2 0:00')).not.toBeInTheDocument()
  })

  it('renders box score tabs and player links', async () => {
    render(<MatchSummary initialSummary={makeSummary()} />)

    expect(screen.getByRole('heading', {name: 'Box score'})).toBeInTheDocument()
    expect(screen.getByRole('tab', {name: 'Lakers'})).toBeInTheDocument()
    expect(screen.getByRole('tab', {name: 'Celtics'})).toBeInTheDocument()

    expect(screen.getByRole('link', {name: /L\. James/})).toHaveAttribute('href', '/players/200')

    await userEvent.click(screen.getByRole('tab', {name: 'Celtics'}))

    const boxScore = screen.getByRole('tabpanel')
    expect(within(boxScore).getByRole('link', {name: /J\. Tatum/})).toHaveAttribute('href', '/players/100')
  })

  it('groups the box score by starters and bench and shows the full stat line', async () => {
    render(<MatchSummary initialSummary={makeSummary()} />)

    const boxScore = screen.getByRole('tabpanel')
    expect(within(boxScore).getByText('Starters')).toBeInTheDocument()
    expect(within(boxScore).getByText('Bench')).toBeInTheDocument()

    const names = () =>
      within(boxScore)
        .getAllByRole('rowheader')
        .map(cell => cell.textContent)
    expect(names()[0]).toContain('L. James')
    expect(names()[1]).toContain('A. Reaves')
    expect(within(boxScore).getByText('9-18')).toBeInTheDocument()
    expect(within(boxScore).queryByRole('button', {name: /more stats/i})).not.toBeInTheDocument()

    await userEvent.click(within(boxScore).getByRole('button', {name: 'Sort by REB, descending'}))

    expect(within(boxScore).queryByText('Starters')).not.toBeInTheDocument()
    expect(names()[0]).toContain('A. Reaves')
    expect(names()[1]).toContain('L. James')
  })

  it('renders team totals and leaders', () => {
    render(<MatchSummary initialSummary={makeSummary()} />)

    expect(screen.getByRole('heading', {name: 'Team totals'})).toBeInTheDocument()
    expect(screen.getAllByText('Points').length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', {name: 'Leaders'})).toBeInTheDocument()
    expect(screen.getAllByText('J. Tatum').length).toBeGreaterThan(0)
    expect(screen.getAllByText('28').length).toBeGreaterThan(0)
  })

  it('shows a preseason label above the tip time', () => {
    render(<MatchSummary initialSummary={makeSummary({seasonType: 'preseason'})} />)

    expect(screen.getAllByText('Preseason')).toHaveLength(1)
  })

  it('hides the season label when the season type is missing', () => {
    render(<MatchSummary initialSummary={makeSummary({seasonType: null})} />)

    expect(screen.queryByText('Preseason')).not.toBeInTheDocument()
    expect(screen.queryByText('Regular')).not.toBeInTheDocument()
    expect(screen.queryByText('Playoffs')).not.toBeInTheDocument()
    expect(screen.queryByText('Play-in')).not.toBeInTheDocument()
  })
})
