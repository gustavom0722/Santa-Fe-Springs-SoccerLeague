export type UserRole = 'admin' | 'referee';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
}

export type DivisionId = 'miercoles-mayor' | 'miercoles-primera' | 'viernes-7v7' | 'domingo-11v11';

export interface Division {
  id: DivisionId;
  name: string;
  format: string;
  day: string;
}

export interface Team {
  id: string;
  name: string;
  divisionId: DivisionId;
  logoUrl?: string;
  points: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  order?: number;
}

export interface Player {
  id: string;
  name: string;
  teamId: string;
  divisionId?: DivisionId; // Optional but helpful
  goalsCount: number;
  number?: string;
}

export type MatchStatus = 'draft' | 'upcoming' | 'pending' | 'completed';

export interface Match {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  homeTeamNameOverride?: string;
  awayTeamNameOverride?: string;
  divisionId: DivisionId;
  date: string;
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
  homePenaltyScore?: number;
  awayPenaltyScore?: number;
  refereeId?: string;
  location?: string;
  fieldId?: string; // Reference to Field
  note?: string;
  scorersSummary?: string;
  scorers?: GoalScorer[];
  round?: number;
}

export interface Field {
  id: string;
  name: string;
  address: string;
}

export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface GoalScorer {
  playerId?: string;
  playerName?: string;
  playerNumber?: string;
  teamId: string;
  goals: number;
}

export interface MatchCard {
  playerId?: string;
  playerName?: string;
  playerNumber?: string;
  teamId: string;
  type: 'yellow' | 'red';
  reason?: string;
}

export interface MatchSubmission {
  id: string;
  matchId: string;
  refereeId: string;
  homeScore: number;
  awayScore: number;
  homePenaltyScore?: number;
  awayPenaltyScore?: number;
  scorers: GoalScorer[];
  cards: MatchCard[];
  comments?: string;
  status: SubmissionStatus;
  timestamp: string;
}
