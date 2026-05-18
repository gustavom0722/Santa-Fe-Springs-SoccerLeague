import { useState, useEffect } from 'react';
import { auth } from '../lib/firebase';
import { firebaseService } from '../lib/firebaseService';
import { Match, Team, Player, MatchSubmission, GoalScorer, MatchCard } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Calendar, ClipboardList, CheckCircle2, Clock, AlertCircle, Plus, Trash2, Trophy } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { where } from 'firebase/firestore';
import { DIVISIONS } from '../constants';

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
    }, [where('refereeId', 'in', [auth.currentUser.uid, auth.currentUser.email])]);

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

  const handleSubmitResult = async (
    matchId: string, 
    homeScore: number, 
    awayScore: number, 
    scorers: GoalScorer[], 
    cards: MatchCard[], 
    comments: string,
    homePenaltyScore?: number,
    awayPenaltyScore?: number
  ) => {
    try {
      const cleanScorers = scorers.map(s => {
        const item: any = {
          teamId: s.teamId || "",
          playerName: s.playerName || "",
          playerNumber: s.playerNumber || "",
          goals: Number(s.goals) || 0
        };
        if (s.playerId) item.playerId = s.playerId;
        return item;
      });

      const cleanCards = cards.map(c => {
        const item: any = {
          teamId: c.teamId || "",
          playerName: c.playerName || "",
          playerNumber: c.playerNumber || "",
          type: c.type || "yellow"
        };
        if (c.playerId) item.playerId = c.playerId;
        return item;
      });

      const submission: any = {
        matchId: matchId || "",
        refereeId: auth.currentUser?.uid || "",
        homeScore: Number(homeScore) || 0,
        awayScore: Number(awayScore) || 0,
        scorers: cleanScorers,
        cards: cleanCards,
        comments: comments || "",
        status: 'pending',
        timestamp: new Date().toISOString()
      };

      if (homePenaltyScore !== undefined && homePenaltyScore !== null) {
        submission.homePenaltyScore = Number(homePenaltyScore);
      }
      if (awayPenaltyScore !== undefined && awayPenaltyScore !== null) {
        submission.awayPenaltyScore = Number(awayPenaltyScore);
      }

      // Add document first
      await firebaseService.addDocument('submissions', submission);
      
      // Update match status
      try {
        await firebaseService.updateDocument('matches', matchId, { status: 'pending' });
      } catch (matchErr: any) {
        console.error("Match status update failed:", matchErr);
        // We still consider it a success if the submission was saved
      }
      
      toast.success('Match result submitted for review');
    } catch (error: any) {
      console.error("Submission error:", error);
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
                      <div className="flex flex-col">
                        <span>{format(new Date(match.date), 'EEEE, MMMM d')}</span>
                        <span className="text-accent-blue mt-0.5">{DIVISIONS.find(d => d.id === match.divisionId)?.name}</span>
                      </div>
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
                      <DialogTrigger render={
                        <Button className="w-full rounded-xl bg-primary-blue hover:bg-primary-blue/90 text-white font-bold gap-2 h-11">
                          <ClipboardList className="w-4 h-4" />
                          Submit Match Report
                        </Button>
                      } />
                      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-[24px] border-none shadow-2xl">
                        <DialogHeader>
                          <DialogTitle className="font-serif text-2xl text-primary-blue">Match Report</DialogTitle>
                          <DialogDescription className="text-grayish">
                            Enter final score and details for {homeTeam?.name} vs {awayTeam?.name}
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
  const [showPenalties, setShowPenalties] = useState(false);
  const [homePenaltyScore, setHomePenaltyScore] = useState<number | undefined>(undefined);
  const [awayPenaltyScore, setAwayPenaltyScore] = useState<number | undefined>(undefined);
  
  const [scorers, setScorers] = useState<GoalScorer[]>([]);
  const [cards, setCards] = useState<MatchCard[]>([]);
  const [comments, setComments] = useState('');

  const addScorer = () => {
    setScorers([...scorers, { teamId: homeTeam?.id || '', playerName: '', playerNumber: '', goals: 1 }]);
  };

  const removeScorer = (index: number) => {
    setScorers(scorers.filter((_, i) => i !== index));
  };

  const updateScorer = (index: number, field: string, value: any) => {
    const newScorers = [...scorers];
    newScorers[index] = { ...newScorers[index], [field]: value } as any;
    setScorers(newScorers);
  };

  const addCard = () => {
    setCards([...cards, { teamId: homeTeam?.id || '', playerName: '', playerNumber: '', type: 'yellow' }]);
  };

  const removeCard = (index: number) => {
    setCards(cards.filter((_, i) => i !== index));
  };

  const updateCard = (index: number, field: string, value: any) => {
    const newCards = [...cards];
    newCards[index] = { ...newCards[index], [field]: value } as any;
    setCards(newCards);
  };

  return (
    <div className="space-y-8 py-4">
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <h3 className="text-[11px] font-black uppercase text-grayish tracking-widest mb-6 text-center">Resultado Final</h3>
        <div className="flex items-center justify-center gap-4">
          <div className="flex-1 text-center space-y-3">
            <Label className="font-black text-primary-blue text-xs block truncate">{homeTeam?.name}</Label>
            <div className="relative">
              <Input 
                className="text-4xl font-black h-20 text-center border-2 border-slate-100 focus:border-primary-blue transition-all rounded-2xl bg-slate-50/50" 
                type="number" 
                inputMode="numeric" 
                min="0" 
                max="99" 
                value={homeScore} 
                onChange={(e) => setHomeScore(parseInt(e.target.value) || 0)} 
              />
              <div className="absolute -bottom-2 translate-y-1/2 left-1/2 -translate-x-1/2 flex gap-1">
                <Button variant="outline" size="icon" className="h-6 w-6 rounded-full bg-white shadow-sm border-slate-100" onClick={() => setHomeScore(Math.max(0, homeScore - 1))}>-</Button>
                <Button variant="outline" size="icon" className="h-6 w-6 rounded-full bg-white shadow-sm border-slate-100" onClick={() => setHomeScore(homeScore + 1)}>+</Button>
              </div>
            </div>
          </div>

          <div className="text-2xl font-black text-slate-200 self-center pt-6">:</div>

          <div className="flex-1 text-center space-y-3">
            <Label className="font-black text-primary-blue text-xs block truncate">{awayTeam?.name}</Label>
            <div className="relative">
              <Input 
                className="text-4xl font-black h-20 text-center border-2 border-slate-100 focus:border-primary-blue transition-all rounded-2xl bg-slate-50/50" 
                type="number" 
                inputMode="numeric" 
                min="0" 
                max="99" 
                value={awayScore} 
                onChange={(e) => setAwayScore(parseInt(e.target.value) || 0)} 
              />
              <div className="absolute -bottom-2 translate-y-1/2 left-1/2 -translate-x-1/2 flex gap-1">
                <Button variant="outline" size="icon" className="h-6 w-6 rounded-full bg-white shadow-sm border-slate-100" onClick={() => setAwayScore(Math.max(0, awayScore - 1))}>-</Button>
                <Button variant="outline" size="icon" className="h-6 w-6 rounded-full bg-white shadow-sm border-slate-100" onClick={() => setAwayScore(awayScore + 1)}>+</Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <Label className="text-[10px] font-black uppercase text-grayish tracking-widest">¿Hubo Penales?</Label>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => {
              if (showPenalties) {
                setHomePenaltyScore(undefined);
                setAwayPenaltyScore(undefined);
              } else {
                setHomePenaltyScore(0);
                setAwayPenaltyScore(0);
              }
              setShowPenalties(!showPenalties);
            }}
            className={`rounded-full text-[10px] font-black h-7 px-4 uppercase tracking-wider transition-all ${showPenalties ? 'bg-accent-blue text-white border-transparent' : 'border-slate-200 text-grayish'}`}
          >
            {showPenalties ? 'Quitar Sección' : 'Activar Penales'}
          </Button>
        </div>

        {showPenalties && (
          <div className="grid grid-cols-2 gap-8 bg-accent-blue/5 p-6 rounded-2xl border border-accent-blue/10 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase text-accent-blue tracking-widest text-center block">Penales {homeTeam?.name}</Label>
              <Input 
                className="text-2xl font-black h-14 text-center border-accent-blue/20 bg-white rounded-xl focus:ring-accent-blue/20" 
                type="number" 
                inputMode="numeric" 
                min="0" 
                value={homePenaltyScore} 
                onChange={(e) => setHomePenaltyScore(parseInt(e.target.value) || 0)} 
              />
            </div>
            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase text-accent-blue tracking-widest text-center block">Penales {awayTeam?.name}</Label>
              <Input 
                className="text-2xl font-black h-14 text-center border-accent-blue/20 bg-white rounded-xl focus:ring-accent-blue/20" 
                type="number" 
                inputMode="numeric" 
                min="0" 
                value={awayPenaltyScore} 
                onChange={(e) => setAwayPenaltyScore(parseInt(e.target.value) || 0)} 
              />
            </div>
            <p className="col-span-2 text-[10px] text-accent-blue/60 italic text-center font-medium">Solo se usa para desempatar en eliminatorias.</p>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-[11px] font-black text-primary-blue uppercase tracking-widest flex items-center gap-2">
            <Trophy className="w-3.5 h-3.5" /> Goleadores
          </h3>
          <Button type="button" variant="outline" size="sm" onClick={addScorer} className="h-8 rounded-full border-slate-200 text-[10px] font-black uppercase tracking-widest px-4 hover:bg-slate-50">
            <Plus className="w-3 h-3 mr-1" /> Nuevo Goleador
          </Button>
        </div>
        
        <div className="space-y-4">
          {scorers.map((scorer, index) => (
            <div key={index} className="flex flex-col gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm group hover:border-accent-blue/30 transition-all">
              <div className="flex items-center gap-2">
                <select 
                  className="flex-1 h-10 px-4 py-2 rounded-xl border border-slate-100 bg-slate-50/50 text-[12px] font-black text-primary-blue uppercase tracking-tight focus:ring-2 focus:ring-accent-blue/20 outline-none appearance-none"
                  value={scorer.teamId}
                  onChange={(e) => updateScorer(index, 'teamId', e.target.value)}
                >
                  <option value={homeTeam?.id}>{homeTeam?.name}</option>
                  <option value={awayTeam?.id}>{awayTeam?.name}</option>
                </select>
                <Button variant="ghost" size="icon" className="text-slate-200 hover:text-danger-red hover:bg-red-50 h-10 w-10 shrink-0 rounded-xl transition-colors" onClick={() => removeScorer(index)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex gap-2">
                <div className="w-20 space-y-1">
                  <Label className="text-[9px] font-black uppercase text-grayish ml-1 tracking-tighter">Num</Label>
                  <Input 
                    className="h-11 text-center font-black text-lg rounded-xl border-slate-100 bg-slate-50/50" 
                    placeholder="10"
                    type="text"
                    inputMode="numeric"
                    value={scorer.playerNumber} 
                    onChange={(e) => updateScorer(index, 'playerNumber', e.target.value)} 
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <Label className="text-[9px] font-black uppercase text-grayish ml-1 tracking-tighter">Nombre Completo</Label>
                  <Input 
                    className="h-11 font-bold text-primary-blue rounded-xl border-slate-100 bg-slate-50/50" 
                    placeholder="Ej: Juan Perez"
                    type="text"
                    value={scorer.playerName} 
                    onChange={(e) => updateScorer(index, 'playerName', e.target.value)} 
                  />
                </div>
                <div className="w-20 space-y-1">
                  <Label className="text-[9px] font-black uppercase text-grayish ml-1 tracking-tighter">Goles</Label>
                  <select 
                    className="w-full h-11 text-center font-black text-accent-blue bg-white border border-slate-100 rounded-xl appearance-none outline-none focus:ring-2 focus:ring-accent-blue/20"
                    value={scorer.goals}
                    onChange={(e) => updateScorer(index, 'goals', parseInt(e.target.value) || 1)}
                  >
                    {[...Array(11)].map((_, i) => (
                      <option key={i} value={i}>{i}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
          {scorers.length === 0 && <p className="text-[11px] text-grayish italic text-center py-6 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">Sin goleadores registrados</p>}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-[11px] font-black text-primary-blue uppercase tracking-widest flex items-center gap-2">
            <ClipboardList className="w-3.5 h-3.5" /> Sanciones
          </h3>
          <Button type="button" variant="outline" size="sm" onClick={addCard} className="h-8 rounded-full border-slate-200 text-[10px] font-black uppercase tracking-widest px-4 hover:bg-slate-50">
            <Plus className="w-3 h-3 mr-1" /> Nueva Tarjeta
          </Button>
        </div>
        
        <div className="space-y-4">
          {cards.map((card, index) => (
            <div key={index} className="flex flex-col gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm group hover:border-danger-red/30 transition-all">
              <div className="flex items-center gap-2">
                <select 
                  className="flex-1 h-10 px-4 py-2 rounded-xl border border-slate-100 bg-slate-50/50 text-[12px] font-black text-primary-blue uppercase tracking-tight outline-none"
                  value={card.teamId}
                  onChange={(e) => updateCard(index, 'teamId', e.target.value)}
                >
                  <option value={homeTeam?.id}>{homeTeam?.name}</option>
                  <option value={awayTeam?.id}>{awayTeam?.name}</option>
                </select>
                <select 
                  className={`w-32 h-10 px-3 py-2 rounded-xl border border-slate-100 font-black text-[10px] uppercase tracking-widest outline-none transition-colors ${card.type === 'yellow' ? 'text-amber-600 bg-amber-50 border-amber-100' : 'text-rose-600 bg-rose-50 border-rose-100'}`}
                  value={card.type}
                  onChange={(e) => updateCard(index, 'type', e.target.value)}
                >
                  <option value="yellow">🟨 Amarilla</option>
                  <option value="red">🟥 Roja</option>
                </select>
                <Button variant="ghost" size="icon" className="text-slate-200 hover:text-danger-red hover:bg-red-50 h-10 w-10 shrink-0 rounded-xl transition-colors" onClick={() => removeCard(index)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex gap-2">
                <div className="w-20 space-y-1">
                  <Label className="text-[9px] font-black uppercase text-grayish ml-1 tracking-tighter">Num</Label>
                  <Input 
                    className="h-11 text-center font-black text-lg rounded-xl border-slate-100 bg-slate-50/50" 
                    placeholder="7"
                    type="text"
                    inputMode="numeric"
                    value={card.playerNumber} 
                    onChange={(e) => updateCard(index, 'playerNumber', e.target.value)} 
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <Label className="text-[9px] font-black uppercase text-grayish ml-1 tracking-tighter">Nombre Completo</Label>
                  <Input 
                    className="h-11 font-bold text-primary-blue rounded-xl border-slate-100 bg-slate-50/50" 
                    placeholder="Ej: David Lopez"
                    type="text"
                    value={card.playerName} 
                    onChange={(e) => updateCard(index, 'playerName', e.target.value)} 
                  />
                </div>
              </div>
            </div>
          ))}
          {cards.length === 0 && <p className="text-[11px] text-grayish italic text-center py-6 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">Sin sanciones registradas</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-[10px] font-black uppercase text-grayish tracking-widest">Observaciones del Árbitro</Label>
        <textarea 
          className="w-full min-h-[100px] p-3 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-primary-blue/20 outline-none transition-all"
          placeholder="Escribe comentarios sobre el partido (incidentes, conducta, etc.)..."
          value={comments}
          onChange={(e) => setComments(e.target.value)}
        />
      </div>

      <Button className="w-full h-12 rounded-xl bg-primary-blue hover:bg-primary-blue/90 text-white font-bold" onClick={() => {
        if (!match.id) {
          toast.error('Error: Match ID is missing');
          return;
        }
        onSubmit(match.id, homeScore, awayScore, scorers, cards, comments, homePenaltyScore, awayPenaltyScore);
      }}>
        Enviar Resultados a Revisión
      </Button>
    </div>
  );
}
