import {TeamSeasonStats} from '@/components/teams/team-season-stats'
import type {TeamSeasonStatPlayer, TeamSeasonStatsResponse} from '@/lib/teams-api'
import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {describe, expect, it} from 'vitest'

function stats(season: number, overrides: Partial<TeamSeasonStatsResponse> = {}): TeamSeasonStatsResponse {
  return {
    season,
    seasonLabel: `${season - 1}–${String(season).slice(-2)}`,
    seasonType: 'regular',
    currentSeason: 2027,
    seasonComplete: season < 2027,
    participated: true,
    players: [],
    ...overrides
  }
}

describe('TeamSeasonStats', () => {
  it('hides Playoffs while the current season is open and no playoff stats exist', () => {
    render(
      <TeamSeasonStats
        regularStats={stats(2027, {seasonComplete: false})}
        playoffStats={stats(2027, {seasonType: 'playoffs', seasonComplete: false, participated: false})}
        teamId='16'
      />
    )

    expect(screen.queryByRole('button', {name: 'Playoffs'})).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Season')).not.toBeInTheDocument()
  })

  it('offers Playoffs for a finished season the team missed', async () => {
    render(
      <TeamSeasonStats
        regularStats={stats(2026)}
        playoffStats={stats(2026, {seasonType: 'playoffs', participated: false})}
        teamId='16'
      />
    )

    await userEvent.click(screen.getByRole('button', {name: 'Playoffs'}))

    expect(screen.getByText('This team did not qualify for the playoffs in 2025–26.')).toBeInTheDocument()
  })

  it('sorts the roster from a column header and lists every stat once', async () => {
    render(
      <TeamSeasonStats
        regularStats={stats(2027, {
          seasonComplete: false,
          players: [
            player({id: '1', fullName: 'Low Scorer', pts: 5, reb: 10}),
            player({id: '2', fullName: 'High Scorer', pts: 20, reb: 3})
          ]
        })}
        playoffStats={stats(2027, {seasonType: 'playoffs', seasonComplete: false, participated: false})}
        teamId='16'
      />
    )

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    for (const label of ['Player', 'GP', 'MIN', 'PTS', 'REB', 'AST', 'STL', 'BLK', 'TO', 'FG%', '3P%', 'FT%']) {
      expect(screen.getByRole('columnheader', {name: label})).toBeInTheDocument()
    }
    expect(screen.getByRole('columnheader', {name: 'PTS'})).toHaveAttribute('aria-sort', 'descending')
    expect(screen.getByRole('button', {name: 'Sort by Player, ascending'})).toBeInTheDocument()

    const names = () => screen.getAllByRole('rowheader').map(cell => cell.textContent)
    expect(names()[0]).toContain('High Scorer')

    await userEvent.click(screen.getByRole('button', {name: 'Sort by REB, descending'}))

    expect(names()[0]).toContain('Low Scorer')
  })
})

function player(
  overrides: Partial<TeamSeasonStatPlayer> & Pick<TeamSeasonStatPlayer, 'id' | 'fullName'>
): TeamSeasonStatPlayer {
  return {
    jersey: null,
    position: 'G',
    headshot: null,
    gp: 10,
    min: 20,
    pts: 0,
    reb: 0,
    ast: 0,
    stl: 0,
    blk: 0,
    tov: 0,
    fgPct: 40,
    threePointPct: 30,
    freeThrowPct: 80,
    ...overrides
  }
}
