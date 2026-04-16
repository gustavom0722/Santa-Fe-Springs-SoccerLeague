import { useState, useEffect } from 'react';
import { auth } from '../lib/firebase';
import { firebaseService } from '../lib/firebaseService';
import { Match, Team, Player, MatchSubmission } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ScrollArea } from '../components/ui/scroll-area';
import { Calendar, ClipboardList, CheckCircle2, Clock, AlertCircle, Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { where } from 'firebase/firestore';

export default function RefereeDashboard() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [submissions, setSubmissions] = useState<MatchSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const unsubMatches = firebaseService.subscribeToCollection('matches', (data) => {
      setMatches(data);
    });

    const unsubTeams = firebaseService.subscribeToCollection('teams', (data) => {
      setTeams(data);
    });

    const unsubPlayers = firebaseService.subscribeToCollection('players', (data) => {
      setPlayers(data);
    });

    const unsubSubmissions = firebaseService.subscribeToCollection('submissions', (data) => {
      setSubmissions(data);
    }, [where('refereeId', '==', auth.currentUser.uid)]);

    setLoading(false);

    return () => {
      unsubMatches();
      unsubTeams();
      unsubPlayers();
      unsubSubmissions();
    };
  }, []);

  const handleSubmitResult = async (matchId: string, homeScore: number, awayScore: number, scorers: { playerId: string, goals: number }[]) => {
    try {
      const submission: Omit<MatchSubmission, 'id'> = {
        matchId,
        refereeId: auth.currentUser!.uid,
        homeScore,
        awayScore,
        scorers,
        status: 'pending',
        timestamp: new Date().toISOString()
      };

      await firebaseService.addDocument('submissions', submission);
      await firebaseService.updateDocument('matches', matchId, { status: 'pending' });
      
      toast.success('Match result submitted for review');
    } catch (error: any) {
      toast.error('Failed to submit result: ' + error.message);
    }
  };

  if (loading) return <div className="text-center py-20">Loading dashboard...</div>;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-serif italic font-bold text-primary-blue">Referee Portal</h1>
        <p className="text-grayish">Submit match results and track your assignments.</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-serif text-primary-blue">Assigned Matches</h2>
            <Badge variant="outline" className="border-slate-200 text-grayish">
              {matches.filter(m => m.status === 'upcoming').length} Pending
            </Badge>
          </div>

          <div className="grid gap-6">
            {matches.filter(m => m.status === 'upcoming').map((match) => {
              const homeTeam = teams.find(t => t.id === match.homeTeamId);
              const awayTeam = teams.find(t => t.id === match.awayTeamId);
              
              return (
                <Card key={match.id} className="rounded-[24px] border border-slate-200 shadow-lg shadow-slate-200/40 bg-white overflow-hidden">
                  <CardContent className="p-6">
                    <div className="flex justify-between text-[10px] font-black text-grayish uppercase tracking-widest border-b border-slate-100 pb-3 mb-4">
                      <span>{format(new Date(match.date), 'EEEE, MMMM d')}</span>
                      <span>{format(new Date(match.date), 'HH:mm')}</span>
                    </div>
                    
                    <div className="flex items-center justify-between mb-8">
                      <div className="flex-1 text-center">
                        <p className="font-black text-primary-blue text-lg">{homeTeam?.name}</p>
                      </div>
                      <div className="bg-slate-100 px-6 py-2 rounded-2xl font-black text-accent-blue text-xl mx-4 border border-slate-200">
                        VS
                      </div>
                      <div className="flex-1 text-center">
                        <p className="font-black text-primary-blue text-lg">{awayTeam?.name}</p>
                      </div>
                    </div>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="w-full rounded-xl bg-primary-blue hover:bg-primary-blue/90 text-white font-bold gap-2 h-11">
                          <ClipboardList className="w-4 h-4" />
                          Submit Match Report
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl rounded-[24px] border-none shadow-2xl">
                        <DialogHeader>
                          <DialogTitle className="font-serif text-2xl text-primary-blue">Match Report</DialogTitle>
                          <DialogDescription className="text-grayish">
                            Enter final score and goal scorers for {homeTeam?.name} vs {awayTeam?.name}
                          </DialogDescription>
                        </DialogHeader>
                        <ResultForm 
                          match={match} 
                          homeTeam={homeTeam} 
                          awayTeam={awayTeam} 
                          players={players}
                          onSubmit={handleSubmitResult}
                        />
                      </DialogContent>
                    </Dialog>
                  </CardContent>
                </Card>
              );
            })}
            {matches.filter(m => m.status === 'upcoming').length === 0 && (
              <Card className="bg-white border-dashed border-2 border-slate-200 rounded-[24px]">
                <CardContent className="flex flex-col items-center justify-center py-12 text-grayish">
                  <CheckCircle2 className="w-12 h-12 mb-4 opacity-20" />
                  <p className="font-medium">No matches assigned to you at this time.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-serif text-primary-blue">Recent Submissions</h2>
          <div className="space-y-4">
            {submissions.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((sub) => {
              const match = matches.find(m => m.id === sub.matchId);
              const home = teams.find(t => t.id === match?.homeTeamId);
              const away = teams.find(t => t.id === match?.awayTeamId);

              return (
                <Card key={sub.id} className="rounded-2xl border border-slate-100 shadow-sm bg-white overflow-hidden hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-[10px] font-black text-grayish uppercase tracking-wider">
                        {format(new Date(sub.timestamp), 'MMM d, HH:mm')}
                      </p>
                      <Badge className={
                        sub.status === 'approved' ? 'bg-success-green text-white border-none' : 
                        sub.status === 'rejected' ? 'bg-danger-red text-white border-none' : 
                        'bg-accent-blue/10 text-accent-blue border-none'
                      }>
                        {sub.status}
                      </Badge>
                    </div>
                    <p className="font-black text-primary-blue text-sm">
                      {home?.name} <span className="text-accent-blue">{sub.homeScore}-{sub.awayScore}</span> {away?.name}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
            {submissions.length === 0 && (
              <p className="text-sm text-grayish italic text-center py-8">
                No recent submissions.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ResultForm({ match, homeTeam, awayTeam, players, onSubmit }: any) {
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [scorers, setScorers] = useState<{ playerId: string, goals: number }[]>([]);

  const homePlayers = players.filter((p: any) => p.teamId === homeTeam?.id);
  const awayPlayers = players.filter((p: any) => p.teamId === awayTeam?.id);

  const addScorer = () => {
    setScorers([...scorers, { playerId: '', goals: 1 }]);
  };

  const removeScorer = (index: number) => {
    setScorers(scorers.filter((_, i) => i !== index));
  };

  const updateScorer = (index: number, field: string, value: any) => {
    const newScorers = [...scorers];
    newScorers[index] = { ...newScorers[index], [field]: value };
    setScorers(newScorers);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>{homeTeam?.name} Score</Label>
          <Input type="number" min="0" value={homeScore} onChange={(e) => setHomeScore(parseInt(e.target.value) || 0)} />
        </div>
        <div className="space-y-2">
          <Label>{awayTeam?.name} Score</Label>
          <Input type="number" min="0" value={awayScore} onChange={(e) => setAwayScore(parseInt(e.target.value) || 0)} />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Goal Scorers</Label>
          <Button type="button" variant="outline" size="sm" onClick={addScorer}>
            <Plus className="w-4 h-4 mr-1" /> Add Scorer
          </Button>
        </div>
        
        <div className="space-y-3">
          {scorers.map((scorer, index) => (
            <div key={index} className="flex gap-2 items-end">
              <div className="flex-1 space-y-1">
                <select 
                  className="w-full h-10 px-3 py-2 rounded-md border border-input bg-background text-sm ring-offset-background"
                  value={scorer.playerId}
                  onChange={(e) => updateScorer(index, 'playerId', e.target.value)}
                >
                  <option value="">Select Player</option>
                  <optgroup label={homeTeam?.name}>
                    {homePlayers.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </optgroup>
                  <optgroup label={awayTeam?.name}>
                    {awayPlayers.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </optgroup>
                </select>
              </div>
              <div className="w-20 space-y-1">
                <Input type="number" min="1" value={scorer.goals} onChange={(e) => updateScorer(index, 'goals', parseInt(e.target.value) || 1)} />
              </div>
              <Button variant="ghost" size="icon" className="text-destructive" onClick={() => removeScorer(index)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <Button className="w-full" onClick={() => onSubmit(match.id, homeScore, awayScore, scorers)}>
        Submit Result
      </Button>
    </div>
  );
}
