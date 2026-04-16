import { useState, useEffect } from 'react';
import { firebaseService } from '../lib/firebaseService';
import { Match, Team, Player, MatchSubmission, UserProfile } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { ScrollArea } from '../components/ui/scroll-area';
import { CheckCircle2, XCircle, Users, Trophy, Calendar, UserPlus, Settings, Database, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { increment } from 'firebase/firestore';
import SeedData from '../components/SeedData';

export default function AdminDashboard() {
  const [submissions, setSubmissions] = useState<MatchSubmission[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubSubmissions = firebaseService.subscribeToCollection('submissions', (data) => {
      setSubmissions(data);
    });

    const unsubMatches = firebaseService.subscribeToCollection('matches', (data) => {
      setMatches(data);
    });

    const unsubTeams = firebaseService.subscribeToCollection('teams', (data) => {
      setTeams(data);
    });

    const unsubPlayers = firebaseService.subscribeToCollection('players', (data) => {
      setPlayers(data);
    });

    const unsubUsers = firebaseService.subscribeToCollection('users', (data) => {
      setUsers(data);
    });

    setLoading(false);

    return () => {
      unsubSubmissions();
      unsubMatches();
      unsubTeams();
      unsubPlayers();
      unsubUsers();
    };
  }, []);

  const handleApprove = async (submission: MatchSubmission) => {
    try {
      const match = matches.find(m => m.id === submission.matchId);
      if (!match) throw new Error('Match not found');

      // 1. Update Match
      await firebaseService.updateDocument('matches', match.id, {
        status: 'completed',
        homeScore: submission.homeScore,
        awayScore: submission.awayScore
      });

      // 2. Update Teams Standings
      const homeTeam = teams.find(t => t.id === match.homeTeamId);
      const awayTeam = teams.find(t => t.id === match.awayTeamId);

      if (homeTeam && awayTeam) {
        let homePoints = 0;
        let awayPoints = 0;
        let homeWon = 0, homeDrawn = 0, homeLost = 0;
        let awayWon = 0, awayDrawn = 0, awayLost = 0;

        if (submission.homeScore > submission.awayScore) {
          homePoints = 3; homeWon = 1; awayLost = 1;
        } else if (submission.homeScore < submission.awayScore) {
          awayPoints = 3; awayWon = 1; homeLost = 1;
        } else {
          homePoints = 1; awayPoints = 1; homeDrawn = 1; awayDrawn = 1;
        }

        await firebaseService.updateDocument('teams', homeTeam.id, {
          played: increment(1),
          won: increment(homeWon),
          drawn: increment(homeDrawn),
          lost: increment(homeLost),
          goalsFor: increment(submission.homeScore),
          goalsAgainst: increment(submission.awayScore),
          goalDifference: increment(submission.homeScore - submission.awayScore),
          points: increment(homePoints)
        });

        await firebaseService.updateDocument('teams', awayTeam.id, {
          played: increment(1),
          won: increment(awayWon),
          drawn: increment(awayDrawn),
          lost: increment(awayLost),
          goalsFor: increment(submission.awayScore),
          goalsAgainst: increment(submission.homeScore),
          goalDifference: increment(submission.awayScore - submission.homeScore),
          points: increment(awayPoints)
        });
      }

      // 3. Update Player Stats
      for (const scorer of submission.scorers) {
        await firebaseService.updateDocument('players', scorer.playerId, {
          goalsCount: increment(scorer.goals)
        });
      }

      // 4. Update Submission Status
      await firebaseService.updateDocument('submissions', submission.id, {
        status: 'approved'
      });

      toast.success('Match result approved and stats updated!');
    } catch (error: any) {
      toast.error('Failed to approve: ' + error.message);
    }
  };

  const handleReject = async (submission: MatchSubmission) => {
    try {
      await firebaseService.updateDocument('submissions', submission.id, {
        status: 'rejected'
      });
      await firebaseService.updateDocument('matches', submission.matchId, {
        status: 'upcoming'
      });
      toast.success('Submission rejected');
    } catch (error: any) {
      toast.error('Failed to reject: ' + error.message);
    }
  };

  if (loading) return <div className="text-center py-20">Loading admin panel...</div>;

  const pendingSubmissions = submissions.filter(s => s.status === 'pending');

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-serif italic font-bold text-primary-blue">Admin Control Center</h1>
          <p className="text-grayish">Manage league data and review match reports.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex items-center gap-2 border-slate-200 text-grayish hover:bg-slate-50">
            <Settings className="w-4 h-4" />
            Settings
          </Button>
        </div>
      </header>

      <Tabs defaultValue="review">
        <TabsList className="bg-slate-100 p-1 rounded-full w-fit border border-slate-200">
          <TabsTrigger value="review" className="relative rounded-full data-[state=active]:bg-primary-blue data-[state=active]:text-white transition-all">
            Review
            {pendingSubmissions.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-danger-red text-[10px] text-white font-bold">
                {pendingSubmissions.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="teams" className="rounded-full data-[state=active]:bg-primary-blue data-[state=active]:text-white transition-all">Teams</TabsTrigger>
          <TabsTrigger value="matches" className="rounded-full data-[state=active]:bg-primary-blue data-[state=active]:text-white transition-all">Schedule</TabsTrigger>
          <TabsTrigger value="users" className="rounded-full data-[state=active]:bg-primary-blue data-[state=active]:text-white transition-all">Personnel</TabsTrigger>
          <TabsTrigger value="system" className="rounded-full data-[state=active]:bg-primary-blue data-[state=active]:text-white transition-all">System</TabsTrigger>
        </TabsList>

        <TabsContent value="review" className="mt-8">
          <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8">
            <div className="space-y-6">
              <div className="panel-header mb-6">
                <h2 className="text-2xl font-serif text-primary-blue">Match Approvals</h2>
                <p className="text-sm text-grayish">Review results submitted by referees</p>
              </div>
              
              <div className="space-y-4">
                {pendingSubmissions.length === 0 ? (
                  <Card className="bg-white border-dashed border-2 border-slate-200 rounded-[24px]">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-grayish">
                      <CheckCircle2 className="w-12 h-12 mb-4 opacity-20" />
                      <p className="font-medium">No pending match reports to review.</p>
                    </CardContent>
                  </Card>
                ) : (
                  pendingSubmissions.map(sub => {
                    const match = matches.find(m => m.id === sub.matchId);
                    const homeTeam = teams.find(t => t.id === match?.homeTeamId);
                    const awayTeam = teams.find(t => t.id === match?.awayTeamId);
                    const referee = users.find(u => u.uid === sub.refereeId);

                    return (
                      <Card key={sub.id} className="rounded-[24px] border border-slate-100 shadow-lg shadow-slate-200/40 bg-white overflow-hidden">
                        <CardContent className="p-6">
                          <div className="match-meta flex justify-between text-[10px] font-black text-grayish uppercase tracking-widest border-b border-slate-50 pb-3 mb-4">
                            <span>Ref: {referee?.name || 'Unknown'}</span>
                            <span>{format(new Date(sub.timestamp), 'MMM d')}</span>
                          </div>
                          
                          <div className="flex items-center justify-between mb-6">
                            <div className="flex-1 text-center">
                              <p className="font-black text-primary-blue">{homeTeam?.name}</p>
                            </div>
                            <div className="bg-slate-100 px-4 py-2 rounded-2xl font-black text-accent-blue text-lg mx-4 border border-slate-200">
                              {sub.homeScore} - {sub.awayScore}
                            </div>
                            <div className="flex-1 text-center">
                              <p className="font-black text-primary-blue">{awayTeam?.name}</p>
                            </div>
                          </div>

                          <div className="space-y-2 mb-6">
                            {sub.scorers.map((s, i) => {
                              const player = players.find(p => p.id === s.playerId);
                              return (
                                <div key={i} className="text-[13px] flex items-center gap-2 text-primary-blue font-medium">
                                  <span className="font-bold text-accent-blue">⚽</span>
                                  <span>{player?.name}</span>
                                  <span className="font-black text-accent-blue">x{s.goals}</span>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex gap-3">
                            <Button variant="outline" className="flex-1 rounded-xl bg-slate-50 text-danger-red border-slate-200 hover:bg-red-50 font-bold" onClick={() => handleReject(sub)}>
                              Reject Report
                            </Button>
                            <Button className="flex-1 rounded-xl bg-primary-blue hover:bg-primary-blue/90 text-white font-bold" onClick={() => handleApprove(sub)}>
                              Approve & Sync
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            </div>

            <div className="bg-slate-100 rounded-[32px] p-8 flex flex-col min-h-[600px] border border-slate-200">
              <div className="bg-primary-blue text-white px-3 py-1 rounded-full text-[10px] font-black uppercase self-start mb-6 tracking-widest">
                Live Site Preview
              </div>
              
              <div className="panel-header mb-8">
                <h2 className="text-4xl font-serif text-primary-blue mb-2">General Standings</h2>
                <p className="text-grayish font-medium">Projected update if approved</p>
              </div>

              <div className="bg-white rounded-2xl overflow-hidden shadow-xl shadow-slate-200/50 flex-1 border border-slate-100">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50 hover:bg-slate-50">
                      <TableHead className="w-12 text-grayish text-[11px] uppercase font-black pl-6">#</TableHead>
                      <TableHead className="text-grayish text-[11px] uppercase font-black">Team</TableHead>
                      <TableHead className="text-center text-grayish text-[11px] uppercase font-black">P</TableHead>
                      <TableHead className="text-center text-grayish text-[11px] uppercase font-black">W</TableHead>
                      <TableHead className="text-center text-grayish text-[11px] uppercase font-black">D</TableHead>
                      <TableHead className="text-center text-grayish text-[11px] uppercase font-black">L</TableHead>
                      <TableHead className="text-right text-grayish text-[11px] uppercase font-black pr-6">PTS</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {teams.slice(0, 8).map((team, index) => (
                      <TableRow key={team.id} className="border-b border-slate-50">
                        <TableCell className="text-grayish font-bold pl-6">{index + 1}</TableCell>
                        <TableCell className="font-black text-primary-blue">{team.name}</TableCell>
                        <TableCell className="text-center font-medium">{team.played}</TableCell>
                        <TableCell className="text-center font-medium">{team.won}</TableCell>
                        <TableCell className="text-center font-medium">{team.drawn}</TableCell>
                        <TableCell className="text-center font-medium">{team.lost}</TableCell>
                        <TableCell className="text-right font-black text-accent-blue pr-6 text-lg">{team.points}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {pendingSubmissions.length > 0 && (
                <div className="bg-success-green/10 text-success-green rounded-2xl p-5 mt-6 text-sm flex items-center gap-4 border border-success-green/20">
                  <div className="w-3 h-3 bg-success-green rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                  <span className="font-bold">
                    Approval will update the standings for <strong>{teams.find(t => t.id === matches.find(m => m.id === pendingSubmissions[0].matchId)?.homeTeamId)?.name}</strong> and <strong>{teams.find(t => t.id === matches.find(m => m.id === pendingSubmissions[0].matchId)?.awayTeamId)?.name}</strong>.
                  </span>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="teams" className="mt-8">
          <Card className="rounded-[24px] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden bg-white">
            <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-row items-center justify-between py-6">
              <div>
                <CardTitle className="font-serif text-3xl text-primary-blue">League Teams</CardTitle>
                <CardDescription className="text-grayish font-medium">Manage teams and their rosters</CardDescription>
              </div>
              <Button size="sm" className="bg-primary-blue hover:bg-primary-blue/90 text-white gap-2 rounded-full px-6 font-bold h-10">
                <Plus className="w-4 h-4" /> Add Team
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                    <TableHead className="text-grayish text-[11px] uppercase font-black pl-8">Team Name</TableHead>
                    <TableHead className="text-center text-grayish text-[11px] uppercase font-black">Played</TableHead>
                    <TableHead className="text-center text-grayish text-[11px] uppercase font-black">Points</TableHead>
                    <TableHead className="text-right text-grayish text-[11px] uppercase font-black pr-8">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teams.map(team => (
                    <TableRow key={team.id} className="border-b border-slate-50 hover:bg-slate-50/30 transition-colors">
                      <TableCell className="font-black text-primary-blue text-lg pl-8">{team.name}</TableCell>
                      <TableCell className="text-center font-medium">{team.played}</TableCell>
                      <TableCell className="text-center font-black text-accent-blue text-xl">{team.points}</TableCell>
                      <TableCell className="text-right pr-8">
                        <Button variant="ghost" size="sm" className="text-grayish hover:text-primary-blue font-bold">Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="matches" className="mt-8">
          <Card className="rounded-[24px] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden bg-white">
            <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-row items-center justify-between py-6">
              <div>
                <CardTitle className="font-serif text-3xl text-primary-blue">Match Schedule</CardTitle>
                <CardDescription className="text-grayish font-medium">Manage upcoming and past matches</CardDescription>
              </div>
              <Button size="sm" className="bg-primary-blue hover:bg-primary-blue/90 text-white gap-2 rounded-full px-6 font-bold h-10">
                <Plus className="w-4 h-4" /> Add Match
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                    <TableHead className="text-grayish text-[11px] uppercase font-black pl-8">Date</TableHead>
                    <TableHead className="text-grayish text-[11px] uppercase font-black">Matchup</TableHead>
                    <TableHead className="text-grayish text-[11px] uppercase font-black">Status</TableHead>
                    <TableHead className="text-right text-grayish text-[11px] uppercase font-black pr-8">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {matches.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(match => {
                    const home = teams.find(t => t.id === match.homeTeamId);
                    const away = teams.find(t => t.id === match.awayTeamId);
                    return (
                      <TableRow key={match.id} className="border-b border-slate-50 hover:bg-slate-50/30 transition-colors">
                        <TableCell className="text-[11px] text-grayish font-black uppercase tracking-widest pl-8">
                          {format(new Date(match.date), 'MMM d, HH:mm')}
                        </TableCell>
                        <TableCell className="font-black text-primary-blue text-lg">
                          {home?.name} <span className="text-slate-300 font-medium mx-2">vs</span> {away?.name}
                        </TableCell>
                        <TableCell>
                          <Badge className={match.status === 'completed' ? 'bg-success-green text-white border-none' : 'bg-accent-blue/10 text-accent-blue border-none'}>
                            {match.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right pr-8">
                          <Button variant="ghost" size="sm" className="text-grayish hover:text-primary-blue font-bold">Edit</Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="mt-8">
          <Card className="rounded-[24px] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden bg-white">
            <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-row items-center justify-between py-6">
              <div>
                <CardTitle className="font-serif text-3xl text-primary-blue">League Personnel</CardTitle>
                <CardDescription className="text-grayish font-medium">Manage referees and administrators</CardDescription>
              </div>
              <Button size="sm" className="bg-primary-blue hover:bg-primary-blue/90 text-white gap-2 rounded-full px-6 font-bold h-10">
                <UserPlus className="w-4 h-4" /> Add Personnel
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                    <TableHead className="text-grayish text-[11px] uppercase font-black pl-8">Name</TableHead>
                    <TableHead className="text-grayish text-[11px] uppercase font-black">Email</TableHead>
                    <TableHead className="text-grayish text-[11px] uppercase font-black">Role</TableHead>
                    <TableHead className="text-right text-grayish text-[11px] uppercase font-black pr-8">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map(user => (
                    <TableRow key={user.uid} className="border-b border-slate-50 hover:bg-slate-50/30 transition-colors">
                      <TableCell className="font-black text-primary-blue text-lg pl-8">{user.name}</TableCell>
                      <TableCell className="text-grayish font-medium italic">{user.email}</TableCell>
                      <TableCell>
                        <Badge className={user.role === 'admin' ? 'bg-primary-blue text-white border-none' : 'bg-slate-100 text-primary-blue border-none'}>
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right pr-8">
                        <Button variant="ghost" size="sm" className="text-grayish hover:text-primary-blue font-bold">Edit</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="mt-8">
          <SeedData />
        </TabsContent>
      </Tabs>
    </div>
  );
}
