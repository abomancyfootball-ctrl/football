export type Lang = 'en' | 'ar';

export interface Team {
  id: string;
  nameEn: string;
  nameAr: string;
  shortName: string;
  group: string;
  primaryColor: string;
  secondaryColor: string;
  captainEn: string;
  captainAr: string;
  coachEn?: string;
  coachAr?: string;
  foundedYear: number;
  bonusPoints?: number;
  descriptionEn?: string;
  descriptionAr?: string;
  logoUrl?: string | null;
}

export type PlayerPosition = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface Player {
  id: string;
  teamId: string;
  nameEn: string;
  nameAr: string;
  position: PlayerPosition;
  number: number;
  age: number;
  photoUrl?: string | null;
  goals: number;
  assists: number;
  cleanSheets: number;
  saves: number;
  yellowCards: number;
  redCards: number;
  matchesPlayed: number;
  mvpAwards: number;
  rating: number;
  isCaptain?: boolean;
  isSubstitute?: boolean;
}

export type MatchStage = 'GROUP' | 'R16' | 'QF' | 'SF' | 'FINAL';
export type MatchStatus = 'UPCOMING' | 'LIVE' | 'COMPLETED' | 'POSTPONED';

export interface MatchEvent {
  id: string;
  minute: number;
  type: 'GOAL' | 'YELLOW' | 'RED' | 'ASSIST' | 'PENALTY';
  teamId: string;
  playerNameEn: string;
  playerNameAr: string;
}

export interface Match {
  id: string;
  stage: MatchStage;
  group?: string | null;
  matchday: number;
  bracketSlot?: string | null;
  homeTeamId: string | null;
  awayTeamId: string | null;
  homePlaceholderEn?: string;
  homePlaceholderAr?: string;
  awayPlaceholderEn?: string;
  awayPlaceholderAr?: string;
  homeScore: number | null;
  awayScore: number | null;
  homePenalties?: number | null;
  awayPenalties?: number | null;
  status: MatchStatus;
  minute: number;
  kickoffAt: string;
  stadiumEn: string;
  stadiumAr: string;
  refereeEn?: string;
  refereeAr?: string;
  featured?: boolean;
  events: MatchEvent[];
}

export interface NewsItem {
  id: string;
  type: 'NEWS' | 'REPORT' | 'ANNOUNCEMENT';
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  contentEn: string;
  contentAr: string;
  imageUrl?: string | null;
  authorEn: string;
  authorAr: string;
  publishedAt: string;
  featured?: boolean;
}

export interface GalleryItem {
  id: string;
  kind: 'PHOTO' | 'VIDEO';
  titleEn: string;
  titleAr: string;
  url: string;
  thumbnailUrl?: string | null;
  category: string;
}

export interface NotificationItem {
  id: string;
  level: 'INFO' | 'LIVE' | 'ALERT' | 'RESULT';
  titleEn: string;
  titleAr: string;
  messageEn: string;
  messageAr: string;
  createdAt: string;
  active: boolean;
}

export interface Sponsor {
  id: string;
  nameEn: string;
  nameAr: string;
  tier: 'PLATINUM' | 'GOLD' | 'OFFICIAL';
  websiteUrl: string;
  logoUrl?: string | null;
}

export interface TournamentSettings {
  tournamentNameEn: string;
  tournamentNameAr: string;
  subtitleEn: string;
  subtitleAr: string;
  kickoffDate: string;
  season: string;
  stadiumEn: string;
  stadiumAr: string;
  contactEmail: string;
  contactPhone: string;
  prizePoolEn: string;
  prizePoolAr: string;
  playersPerTeam: number;
  subsTbd: boolean;
  maxSubstitutes: number | null;
  matchDurationMinutes: number;
  socialLinks: {
    facebook: string;
    instagram: string;
    youtube: string;
    twitter: string;
  };
}

export interface TournamentState {
  teams: Team[];
  players: Player[];
  matches: Match[];
  news: NewsItem[];
  gallery: GalleryItem[];
  notifications: NotificationItem[];
  sponsors: Sponsor[];
  settings: TournamentSettings;
}

export interface StandingRow {
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  gd: number;
  points: number;
  form: ('W' | 'D' | 'L')[];
}
