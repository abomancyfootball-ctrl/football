import type { Match, StandingRow, Team } from '../types';

export function computeGroupStandings(
  teams: Team[],
  matches: Match[],
  groupName: string,
): StandingRow[] {
  const groupTeams = teams.filter((t) => t.group === groupName);
  const map = new Map<string, StandingRow>();

  for (const team of groupTeams) {
    map.set(team.id, {
      team,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      points: Number(team.bonusPoints || 0),
      form: [],
    });
  }

  // Sort chronologically so form badges reflect latest matches
  const groupMatches = matches
    .filter(
      (m) =>
        m.stage === 'GROUP' &&
        (m.status === 'COMPLETED' || m.status === 'LIVE') &&
        m.homeScore !== null &&
        m.awayScore !== null,
    )
    .sort((a, b) => new Date(a.kickoffAt).getTime() - new Date(b.kickoffAt).getTime());

  for (const m of groupMatches) {
    if (!m.homeTeamId || !m.awayTeamId) continue;
    const home = map.get(m.homeTeamId);
    const away = map.get(m.awayTeamId);
    if (!home || !away) continue;

    const hs = Number(m.homeScore);
    const as = Number(m.awayScore);

    home.played += 1;
    away.played += 1;
    home.gf += hs;
    home.ga += as;
    away.gf += as;
    away.ga += hs;

    if (hs > as) {
      home.won += 1;
      home.points += 3;
      away.lost += 1;
      home.form.push('W');
      away.form.push('L');
    } else if (hs < as) {
      away.won += 1;
      away.points += 3;
      home.lost += 1;
      away.form.push('W');
      home.form.push('L');
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
      home.form.push('D');
      away.form.push('D');
    }
  }

  const rows = Array.from(map.values()).map((r) => ({
    ...r,
    gd: r.gf - r.ga,
    form: r.form.slice(-5),
  }));

  rows.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.gd !== a.gd) return b.gd - a.gd;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return a.team.nameEn.localeCompare(b.team.nameEn);
  });

  return rows;
}

export function getAllGroups(teams: Team[]): string[] {
  return Array.from(new Set(teams.map((t) => t.group))).sort();
}

export function getMatchWinnerId(match: Match): string | null {
  if (match.status !== 'COMPLETED' || !match.homeTeamId || !match.awayTeamId) return null;
  if (match.homeScore === null || match.awayScore === null) return null;
  if (match.homeScore > match.awayScore) return match.homeTeamId;
  if (match.awayScore > match.homeScore) return match.awayTeamId;
  if (
    match.homePenalties !== null &&
    match.homePenalties !== undefined &&
    match.awayPenalties !== null &&
    match.awayPenalties !== undefined
  ) {
    if (match.homePenalties > match.awayPenalties) return match.homeTeamId;
    if (match.awayPenalties > match.homePenalties) return match.awayTeamId;
  }
  return null;
}

export function formatMatchDate(iso: string, lang: 'en' | 'ar'): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(d);
  } catch {
    return iso;
  }
}

export function formatMatchTime(iso: string, lang: 'en' | 'ar'): string {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return '';
  }
}
