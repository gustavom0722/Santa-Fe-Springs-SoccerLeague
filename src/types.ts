export type UserRole = 'admin' | 'referee';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface Team {
  id: string;
  name: string;
  logoUrl?: string;
  points: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
}

export interface Player {
  id: string;
  name: string;
  teamId: string;
  goalsCount: number;
}

export type MatchStatus = 'upcoming' | 'pending' | 'completed';

export interface Match {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  date: string;
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
  refereeId?: string;
}

export type SubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface GoalScorer {
  playerId: string;
  goals: number;
}

export interface MatchSubmission {
  id: string;
  matchId: string;
  refereeId: string;
  homeScore: number;
  awayScore: number;
  scorers: GoalScorer[];
  status: SubmissionStatus;
  timestamp: string;
}
