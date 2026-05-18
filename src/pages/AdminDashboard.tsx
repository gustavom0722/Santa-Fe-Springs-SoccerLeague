import { useState, useEffect, useMemo } from 'react';
import { firebaseService } from '../lib/firebaseService';
import { Match, Team, Player, MatchSubmission, UserProfile, DivisionId, Field, GoalScorer, MatchCard } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { CheckCircle2, XCircle, Users, Trophy, Calendar, UserPlus, Settings, Database, Plus, Wand2, Filter, Edit2, ClipboardList, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { increment } from 'firebase/firestore';
import SeedData from '../components/SeedData';
import FieldManagement from '../components/FieldManagement';
import ScheduleGenerator from '../components/ScheduleGenerator';
import { DIVISIONS } from '../constants';
import { DivisionSelector } from '../components/DivisionSelector';

function AddTeamForm({ onAdd }: { onAdd: (name: string, divisionId: DivisionId) => Promise<void> }) {
  const [name, setName] = useState('');
  const [divisionId, setDivisionId] = useState<DivisionId>(DIVISIONS[0].id);

  return (
    <div className="space-y-4 py-4">
      <div className="space-y-2">
        <Label>Nombre del Equipo</Label>
        <Input placeholder="ej. Real Madrid" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label>División</Label>
        <select 
          className="w-full h-10 px-3 py-2 rounded-md border border-input text-sm bg-white" 
          value={divisionId} 
          onChange={(e) => setDivisionId(e.target.value as DivisionId)}
        >
          {DIVISIONS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      <Button className="w-full" onClick={() => {
        if (!name.trim()) return toast.error('El nombre es obligatorio');
        onAdd(name, divisionId);
      }}>Crear Equipo</Button>
    </div>
  );
}

function EditTeamStatsForm({ team, onUpdate }: { team: Team, onUpdate: (data: Partial<Team>) => Promise<void> }) {
  const [stats, setStats] = useState({
    played: team.played,
    won: team.won,
    drawn: team.drawn,
    lost: team.lost,
    goalsFor: team.goalsFor,
    goalsAgainst: team.goalsAgainst,
    goalDifference: team.goalDifference,
    points: team.points
  });

  const handleChange = (field: string, value: string) => {
    const numValue = parseInt(value) || 0;
    setStats(prev => ({ ...prev, [field]: numValue }));
  };

  return (
    <div className="space-y-4 py-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>JJ (Played)</Label>
          <Input type="number" value={stats.played} onChange={(e) => handleChange('played', e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>JG (Won)</Label>
          <Input type="number" value={stats.won} onChange={(e) => handleChange('won', e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>JE (Drawn)</Label>
          <Input type="number" value={stats.drawn} onChange={(e) => handleChange('drawn', e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>JP (Lost)</Label>
          <Input type="number" value={stats.lost} onChange={(e) => handleChange('lost', e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>GF (Goals For)</Label>
          <Input type="number" value={stats.goalsFor} onChange={(e) => handleChange('goalsFor', e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>GC (Goals Against)</Label>
          <Input type="number" value={stats.goalsAgainst} onChange={(e) => handleChange('goalsAgainst', e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>DG (Difference)</Label>
          <Input type="number" value={stats.goalDifference} onChange={(e) => handleChange('goalDifference', e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label>PTS (Points)</Label>
          <Input type="number" value={stats.points} onChange={(e) => handleChange('points', e.target.value)} />
        </div>
      </div>
      <Button className="w-full bg-primary-blue hover:bg-primary-blue/90" onClick={() => onUpdate(stats)}>
        Guardar Cambios
      </Button>
    </div>
  );
}

function AddMatchForm({ teams, referees, fields, existingMatches, onAdd }: { teams: Team[], referees: UserProfile[], fields: Field[], existingMatches: Match[], onAdd: (data: any) => Promise<void> }) {
  const [divisionId, setDivisionId] = useState<DivisionId>(DIVISIONS[0].id);
  const [homeTeamId, setHomeTeamId] = useState('');
  const [awayTeamId, setAwayTeamId] = useState('');
  const [date, setDate] = useState('');
  const [refereeId, setRefereeId] = useState('');
  const [location, setLocation] = useState('');
  const [customLocation, setCustomLocation] = useState('');
  const [isCustomLocation, setIsCustomLocation] = useState(false);
  const [round, setRound] = useState<number>(1);

  const filteredTeams = teams.filter(t => t.divisionId === divisionId);

  // Check which teams homeTeamId has already played in this division
  const teamsAlreadyPlayed = useMemo(() => {
    if (!homeTeamId) return new Set<string>();
    const played = new Set<string>();
    existingMatches.forEach(m => {
      if (m.divisionId === divisionId) {
        if (m.homeTeamId === homeTeamId) played.add(m.awayTeamId);
        if (m.awayTeamId === homeTeamId) played.add(m.homeTeamId);
      }
    });
    return played;
  }, [homeTeamId, existingMatches, divisionId]);

  return (
    <div className="space-y-5 py-4">
      <div className="space-y-2">
        <Label className="text-[11px] font-black uppercase text-grayish tracking-widest">División</Label>
        <select 
          className="w-full h-11 px-3 py-2 rounded-xl border-2 border-slate-100 text-sm bg-white focus:border-primary-blue outline-none transition-all" 
          value={divisionId} 
          onChange={(e) => {
            setDivisionId(e.target.value as DivisionId);
            setHomeTeamId('');
            setAwayTeamId('');
          }}
        >
          {DIVISIONS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-[11px] font-black uppercase text-grayish tracking-widest">Local</Label>
          <select className="w-full h-11 px-3 py-2 rounded-xl border-2 border-slate-100 text-sm bg-white focus:border-primary-blue outline-none transition-all" value={homeTeamId} onChange={(e) => setHomeTeamId(e.target.value)}>
            <option value="">Seleccionar Equipo</option>
            {filteredTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <Label className="text-[11px] font-black uppercase text-grayish tracking-widest">Visitante</Label>
          <select className="w-full h-11 px-3 py-2 rounded-xl border-2 border-slate-100 text-sm bg-white focus:border-primary-blue outline-none transition-all font-medium" value={awayTeamId} onChange={(e) => setAwayTeamId(e.target.value)}>
            <option value="">Seleccionar Equipo</option>
            {filteredTeams.map(t => {
              const hasPlayed = teamsAlreadyPlayed.has(t.id);
              return (
                <option 
                  key={t.id} 
                  value={t.id} 
                  className={hasPlayed ? 'text-danger-red line-through' : ''}
                >
                  {t.name} {hasPlayed ? '⚠️ Ya se jugaron' : ''}
                </option>
              );
            })}
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-[11px] font-black uppercase text-grayish tracking-widest">Fecha y Hora</Label>
        <div className="relative">
          <Input 
            type="datetime-local" 
            className="h-11 rounded-xl border-2 border-slate-100 focus:border-primary-blue transition-all" 
            value={date} 
            onChange={(e) => setDate(e.target.value)} 
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label className="text-[11px] font-black uppercase text-grayish tracking-widest">Árbitro</Label>
        <select className="w-full h-11 px-3 py-2 rounded-xl border-2 border-slate-100 text-sm bg-white focus:border-primary-blue outline-none transition-all" value={refereeId} onChange={(e) => setRefereeId(e.target.value)}>
          <option value="">Seleccionar Árbitro</option>
          {referees.map(r => <option key={r.uid} value={r.uid}>{r.name}</option>)}
        </select>
      </div>
      <div className="space-y-2">
        <Label className="text-[11px] font-black uppercase text-grayish tracking-widest">Ubicación</Label>
        {!isCustomLocation ? (
          <div className="flex gap-2">
            <select 
              className="flex-1 h-11 px-3 py-2 rounded-xl border-2 border-slate-100 text-sm bg-white focus:border-primary-blue outline-none transition-all" 
              value={location} 
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="">Seleccionar Campo</option>
              {fields.map(f => <option key={f.id} value={f.name}>{f.name}</option>)}
            </select>
            <Button variant="outline" className="h-11 rounded-xl px-3 border-2 border-slate-100 text-xs" onClick={() => setIsCustomLocation(true)}>
              Otro
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Input 
              placeholder="Ubicación manual" 
              className="h-11 rounded-xl border-2 border-slate-100" 
              value={customLocation} 
              onChange={(e) => setCustomLocation(e.target.value)} 
            />
            <Button variant="outline" className="h-11 rounded-xl px-3 border-2 border-slate-100" onClick={() => {
              setIsCustomLocation(false);
              setCustomLocation('');
            }}>
              Lista
            </Button>
          </div>
        )}
      </div>
      <div className="space-y-2">
        <Label className="text-[11px] font-black uppercase text-grayish tracking-widest">Jornada (Semana/Round)</Label>
        <Input 
          type="number" 
          className="h-11 rounded-xl border-2 border-slate-100" 
          value={round} 
          onChange={(e) => setRound(parseInt(e.target.value) || 1)} 
        />
      </div>
      <Button className="w-full h-12 rounded-2xl bg-primary-blue hover:bg-ink-black text-white font-black shadow-lg shadow-primary-blue/20 transition-all" onClick={() => {
        if (!homeTeamId || !awayTeamId || !date || !refereeId || (!location && !customLocation)) return toast.error('Todos los campos son obligatorios');
        onAdd({ homeTeamId, awayTeamId, divisionId, date, refereeId, location: isCustomLocation ? customLocation : location, round });
      }}>Programar Partido</Button>
    </div>
  );
}

function ManualResultForm({ match, homeTeam, awayTeam, players, teams, onSave, onSaveDraft }: { 
  match: Match, 
  homeTeam: Team | undefined, 
  awayTeam: Team | undefined, 
  players: Player[], 
  teams: Team[],
  onSave: (submission: any) => Promise<void>,
  onSaveDraft?: (submission: any) => Promise<void>
}) {
  const [homeScore, setHomeScore] = useState(match.homeScore || 0);
  const [awayScore, setAwayScore] = useState(match.awayScore || 0);
  const [homePenaltyScore, setHomePenaltyScore] = useState<number | undefined>(match.homePenaltyScore || undefined);
  const [awayPenaltyScore, setAwayPenaltyScore] = useState<number | undefined>(match.awayPenaltyScore || undefined);
  const [scorers, setScorers] = useState<GoalScorer[]>([]);
  const [cards, setCards] = useState<MatchCard[]>([]);
  const [comments, setComments] = useState(match.note || '');

  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const [manualPlayerName, setManualPlayerName] = useState('');
  const [manualPlayerNumber, setManualPlayerNumber] = useState('');
  const [isManualPlayer, setIsManualPlayer] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState(match.homeTeamId);
  const [goalCount, setGoalCount] = useState(1);
  
  const [cardPlayerId, setCardPlayerId] = useState('');
  const [cardManualName, setCardManualName] = useState('');
  const [cardManualNumber, setCardManualNumber] = useState('');
  const [isCardManual, setIsCardManual] = useState(false);
  const [cardTeamId, setCardTeamId] = useState(match.homeTeamId);
  const [cardType, setCardType] = useState<'yellow' | 'red'>('yellow');

  const addScorer = () => {
    let newScorer: GoalScorer;
    if (isManualPlayer) {
      if (!manualPlayerName) return toast.error("Ingresa nombre del jugador");
      newScorer = {
        playerName: manualPlayerName,
        playerNumber: manualPlayerNumber,
        teamId: selectedTeamId,
        goals: goalCount
      };
    } else {
      const p = players.find(p => p.id === selectedPlayerId);
      if (!p) return toast.error("Selecciona un jugador");
      newScorer = {
        playerId: p.id,
        playerName: p.name,
        playerNumber: p.number,
        teamId: p.teamId,
        goals: goalCount
      };
    }
    setScorers([...scorers, newScorer]);
    setManualPlayerName('');
    setManualPlayerNumber('');
    setSelectedPlayerId('');
  };

  const addCard = () => {
    let newCard: MatchCard;
    if (isCardManual) {
      if (!cardManualName) return toast.error("Ingresa nombre del jugador");
      newCard = {
        playerName: cardManualName,
        playerNumber: cardManualNumber,
        teamId: cardTeamId,
        type: cardType
      };
    } else {
      const p = players.find(p => p.id === cardPlayerId);
      if (!p) return toast.error("Selecciona un jugador");
      newCard = {
        playerId: p.id,
        playerName: p.name,
        playerNumber: p.number,
        teamId: p.teamId,
        type: cardType
      };
    }
    setCards([...cards, newCard]);
    setCardManualName('');
    setCardManualNumber('');
    setCardPlayerId('');
  };

  return (
    <div className="space-y-6 py-4 max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar">
       <div className="grid grid-cols-2 gap-4 md:gap-8 items-center bg-slate-50 p-4 md:p-6 rounded-3xl border border-slate-100">
          <div className="text-center space-y-3">
             <Label className="text-[10px] font-black uppercase text-grayish tracking-widest block truncate">{homeTeam?.name}</Label>
             <div className="flex flex-col items-center justify-center gap-2">
                <select 
                  className="w-full max-w-[80px] h-14 md:h-16 text-2xl md:text-3xl font-black text-center rounded-2xl border-2 border-slate-200 bg-white focus:border-primary-blue outline-none transition-all"
                  value={homeScore}
                  onChange={(e) => setHomeScore(parseInt(e.target.value))}
                >
                  {[...Array(21).keys()].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
                <Input 
                  type="number" 
                  className="w-full max-w-[64px] h-9 text-center rounded-xl bg-white border border-slate-200 text-xs" 
                  placeholder="Penales"
                  value={homePenaltyScore ?? ''}
                  onChange={(e) => setHomePenaltyScore(e.target.value ? parseInt(e.target.value) : undefined)}
                />
             </div>
          </div>
          <div className="text-center space-y-3">
             <Label className="text-[10px] font-black uppercase text-grayish tracking-widest block truncate">{awayTeam?.name}</Label>
             <div className="flex flex-col items-center justify-center gap-2">
                <select 
                  className="w-full max-w-[80px] h-14 md:h-16 text-2xl md:text-3xl font-black text-center rounded-2xl border-2 border-slate-200 bg-white focus:border-primary-blue outline-none transition-all"
                  value={awayScore}
                  onChange={(e) => setAwayScore(parseInt(e.target.value))}
                >
                  {[...Array(21).keys()].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
                <Input 
                  type="number" 
                  className="w-full max-w-[64px] h-9 text-center rounded-xl bg-white border border-slate-200 text-xs" 
                  placeholder="Penales"
                  value={awayPenaltyScore ?? ''}
                  onChange={(e) => setAwayPenaltyScore(e.target.value ? parseInt(e.target.value) : undefined)}
                />
             </div>
          </div>
       </div>

       <div className="space-y-4">
         <Label className="text-[11px] font-black uppercase text-grayish tracking-widest">Goleadores</Label>
         <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
            <div className="flex flex-col md:flex-row gap-2">
               <div className="flex-1">
                 {!isManualPlayer ? (
                   <select 
                     className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-primary-blue outline-none"
                     value={selectedPlayerId}
                     onChange={(e) => setSelectedPlayerId(e.target.value)}
                   >
                     <option value="">Seleccionar de lista...</option>
                     {players
                       .filter(p => p.teamId === match.homeTeamId || p.teamId === match.awayTeamId)
                       .map(p => <option key={p.id} value={p.id}>{p.name} ({teams.find(t => t.id === p.teamId)?.name})</option>)
                     }
                   </select>
                 ) : (
                   <div className="flex gap-2">
                     <Input placeholder="Nombre Jugador" value={manualPlayerName} onChange={(e) => setManualPlayerName(e.target.value)} className="flex-1 h-10 rounded-xl" />
                     <Input placeholder="#" value={manualPlayerNumber} onChange={(e) => setManualPlayerNumber(e.target.value)} className="w-16 h-10 rounded-xl" />
                     <select className="h-10 px-2 rounded-xl border border-slate-200 bg-white text-[10px] outline-none" value={selectedTeamId} onChange={(e) => setSelectedTeamId(e.target.value)}>
                        <option value={match.homeTeamId}>Local</option>
                        <option value={match.awayTeamId}>Visitante</option>
                     </select>
                   </div>
                 )}
               </div>
               <div className="flex gap-2">
                 <select className="flex-1 md:w-16 h-10 rounded-xl border border-slate-200 bg-white outline-none" value={goalCount} onChange={(e) => setGoalCount(parseInt(e.target.value))}>
                    {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n} Goles</option>)}
                 </select>
                 <Button size="icon" variant="outline" className="h-10 w-10 rounded-xl bg-white border-slate-200 hover:bg-slate-100" onClick={addScorer}><Plus className="w-4 h-4" /></Button>
               </div>
            </div>
            <button className="text-[10px] font-black text-accent-blue underline uppercase tracking-tighter" onClick={() => setIsManualPlayer(!isManualPlayer)}>
              {isManualPlayer ? '← Seleccionar de la Liga' : '+ Ingreso Manual (Jugador no registrado)'}
            </button>

            <div className="space-y-2 mt-4 max-h-[150px] overflow-y-auto">
               {scorers.map((s, i) => (
                 <div key={i} className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-100 text-sm shadow-sm">
                   <div className="flex items-center gap-2">
                     <Badge variant="secondary" className="bg-slate-100 text-[10px]">{teams.find(t => t.id === s.teamId)?.name}</Badge>
                     <span className="font-bold text-primary-blue">{s.playerNumber ? `#${s.playerNumber} ` : ''}{s.playerName}</span>
                   </div>
                   <div className="flex items-center gap-3">
                     <span className="font-black text-accent-blue bg-accent-blue/5 px-2 py-0.5 rounded italic">x{s.goals}</span>
                     <button onClick={() => setScorers(scorers.filter((_, idx) => idx !== i))} className="text-slate-300 hover:text-danger-red transition-colors"><Trash2 className="w-4 h-4" /></button>
                   </div>
                 </div>
               ))}
               {scorers.length === 0 && <p className="text-[11px] text-grayish italic text-center py-2">No se han registrado goles aún.</p>}
            </div>
         </div>
       </div>

       <div className="space-y-4">
         <Label className="text-[11px] font-black uppercase text-grayish tracking-widest">Tarjetas</Label>
         <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
            <div className="flex flex-col md:flex-row gap-2">
               <div className="flex-1">
                 {!isCardManual ? (
                   <select 
                     className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:border-primary-blue outline-none"
                     value={cardPlayerId}
                     onChange={(e) => setCardPlayerId(e.target.value)}
                   >
                     <option value="">Seleccionar Jugador...</option>
                     {players
                       .filter(p => p.teamId === match.homeTeamId || p.teamId === match.awayTeamId)
                       .map(p => <option key={p.id} value={p.id}>{p.name} ({teams.find(t => t.id === p.teamId)?.name})</option>)
                     }
                   </select>
                 ) : (
                   <div className="flex gap-2">
                     <Input placeholder="Nombre Jugador" value={cardManualName} onChange={(e) => setCardManualName(e.target.value)} className="flex-1 h-10 rounded-xl" />
                     <Input placeholder="#" value={cardManualNumber} onChange={(e) => setCardManualNumber(e.target.value)} className="w-16 h-10 rounded-xl" />
                     <select className="h-10 px-2 rounded-xl border border-slate-200 bg-white text-[10px] outline-none" value={cardTeamId} onChange={(e) => setCardTeamId(e.target.value)}>
                        <option value={match.homeTeamId}>Local</option>
                        <option value={match.awayTeamId}>Visitante</option>
                     </select>
                   </div>
                 )}
               </div>
               <div className="flex gap-2">
                 <select className="flex-1 md:w-32 h-10 rounded-xl border border-slate-200 bg-white outline-none font-bold" value={cardType} onChange={(e) => setCardType(e.target.value as any)}>
                    <option value="yellow">🟨 Amarilla</option>
                    <option value="red">🟥 Roja</option>
                 </select>
                 <Button size="icon" variant="outline" className="h-10 w-10 rounded-xl bg-white border-slate-200 hover:bg-slate-100" onClick={addCard}><Plus className="w-4 h-4" /></Button>
               </div>
            </div>
            <button className="text-[10px] font-black text-accent-blue underline uppercase tracking-tighter" onClick={() => setIsCardManual(!isCardManual)}>
              {isCardManual ? '← Seleccionar de la Liga' : '+ Ingreso Manual (Jugador no registrado)'}
            </button>

            <div className="space-y-2 mt-4 max-h-[150px] overflow-y-auto">
               {cards.map((c, i) => (
                 <div key={i} className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-100 text-sm shadow-sm">
                   <div className="flex items-center gap-2">
                     <Badge variant="secondary" className="bg-slate-100 text-[10px]">{teams.find(t => t.id === c.teamId)?.name}</Badge>
                     <span className="font-bold text-primary-blue">{c.playerNumber ? `#${c.playerNumber} ` : ''}{c.playerName}</span>
                   </div>
                   <div className="flex items-center gap-3">
                     <Badge className={c.type === 'yellow' ? 'bg-amber-100 text-amber-600 border-none px-2 py-0.5' : 'bg-rose-100 text-rose-600 border-none px-2 py-0.5'}>
                       {c.type === 'yellow' ? 'Amarilla' : 'Roja'}
                     </Badge>
                     <button onClick={() => setCards(cards.filter((_, idx) => idx !== i))} className="text-slate-300 hover:text-danger-red transition-colors"><Trash2 className="w-4 h-4" /></button>
                   </div>
                 </div>
               ))}
               {cards.length === 0 && <p className="text-[11px] text-grayish italic text-center py-2">No hay tarjetas registradas.</p>}
            </div>
         </div>
       </div>

       <div className="space-y-2">
         <Label className="text-[11px] font-black uppercase text-grayish tracking-widest">Observaciones Administrativas</Label>
         <Input 
           placeholder="Notas internas sobre el partido, incidentes, etc..." 
           value={comments} 
           onChange={(e) => setComments(e.target.value)} 
           className="rounded-2xl h-14 bg-slate-50 border-slate-100 focus:bg-white transition-colors" 
         />
       </div>

       <div className="flex flex-col md:flex-row gap-3">
         <Button 
          variant="outline" 
          className="flex-1 h-14 border-slate-200 rounded-2xl font-black text-grayish hover:bg-slate-50 transition-all" 
          onClick={() => {
            if (onSaveDraft) {
              onSaveDraft({ 
                homeScore, 
                awayScore, 
                homePenaltyScore, 
                awayPenaltyScore, 
                scorers, 
                cards, 
                comments,
                status: 'pending',
                matchId: match.id,
                refereeId: 'admin',
                timestamp: new Date().toISOString()
              });
            } else {
              toast.info("Esta función estará disponible pronto");
            }
          }}
        >
          Guardar como Borrador
        </Button>
        <Button className="flex-1 h-14 bg-primary-blue hover:bg-ink-black text-white rounded-2xl font-black text-lg shadow-xl shadow-primary-blue/20 transition-all active:scale-[0.98]" onClick={() => {
          onSave({ 
            homeScore, 
            awayScore, 
            homePenaltyScore, 
            awayPenaltyScore, 
            scorers, 
            cards, 
            comments,
            status: 'approved',
            matchId: match.id,
            refereeId: 'admin',
            timestamp: new Date().toISOString()
          });
        }}>Publicar Resultado (Ir a Live)</Button>
       </div>
    </div>
  );
}

function AddUserForm({ onAdd }: { onAdd: (data: any) => Promise<void> }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [uid, setUid] = useState('');
  const [role, setRole] = useState<'admin' | 'referee'>('referee');

  return (
    <div className="space-y-4 py-4">
      <div className="space-y-2">
        <Label>Nombre Completo</Label>
        <Input placeholder="ej. Juan Pérez" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label>Email</Label>
        <Input type="email" placeholder="ej. juan@ejemplo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label>UID de Usuario (Opcional)</Label>
        <p className="text-[10px] text-grayish mb-1">Dejar en blanco para invitar via email. La cuenta se vinculará en su primer inicio de sesión.</p>
        <Input placeholder="Copiar de la pestaña Auth o dejar en blanco" value={uid} onChange={(e) => setUid(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label>Rol</Label>
        <select className="w-full h-10 px-3 py-2 rounded-md border border-input text-sm" value={role} onChange={(e) => setRole(e.target.value as any)}>
          <option value="referee">Árbitro</option>
          <option value="admin">Administrador</option>
        </select>
      </div>
      <Button className="w-full" onClick={() => {
        if (!name.trim()) return toast.error('El nombre es obligatorio');
        if (!email.trim()) return toast.error('El email es obligatorio');
        // Use provided UID or fallback to email as temp ID
        const finalUid = uid.trim() || email.trim();
        onAdd({ name, email, uid: finalUid, role });
      }}>Agregar Personal</Button>
    </div>
  );
}

export default function AdminDashboard({ user: currentUser }: { user: UserProfile | null }) {
  const isSuperAdmin = currentUser && currentUser.email === 'gusmata722@gmail.com';
  const [submissions, setSubmissions] = useState<MatchSubmission[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [fields, setFields] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDivisionId, setSelectedDivisionId] = useState<DivisionId>(DIVISIONS[0].id);
  const [selectedRound, setSelectedRound] = useState<string>('upcoming'); // 'upcoming', 'last', 'all', or round number
  const [selectedMatches, setSelectedMatches] = useState<Set<string>>(new Set());

  const roundsList = useMemo(() => {
    const rounds = Array.from(new Set(matches
      .filter(m => m.divisionId === selectedDivisionId && m.round)
      .map(m => m.round!)
    )).sort((a, b) => (a as number) - (b as number)) as number[];
    return rounds;
  }, [matches, selectedDivisionId]);

  const currentRoundInfo = useMemo(() => {
    const upcoming = matches
      .filter(m => m.divisionId === selectedDivisionId && m.status === 'upcoming')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    const last = matches
      .filter(m => m.divisionId === selectedDivisionId && m.status === 'completed')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return {
      upcomingRound: upcoming.length > 0 ? upcoming[0].round : null,
      lastRound: last.length > 0 ? last[0].round : null
    };
  }, [matches, selectedDivisionId]);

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

    const unsubFields = firebaseService.subscribeToCollection('fields', (data) => {
      setFields(data);
    });

    setLoading(false);

    return () => {
      unsubSubmissions();
      unsubMatches();
      unsubTeams();
      unsubPlayers();
      unsubUsers();
      unsubFields();
    };
  }, []);

  const sortedTeamsList = useMemo(() => {
    return [...teams]
      .filter(t => t.divisionId === selectedDivisionId)
      .sort((a, b) => 
        (b.points || 0) - (a.points || 0) || 
        (b.goalDifference || 0) - (a.goalDifference || 0) || 
        (b.goalsFor || 0) - (a.goalsFor || 0) || 
        (a.order || 0) - (b.order || 0)
      );
  }, [teams, selectedDivisionId]);

  const handleApprove = async (submission: MatchSubmission) => {
    try {
      const match = matches.find(m => m.id === submission.matchId);
      if (!match) throw new Error('Match not found');

      // 1. Construct Scorers Summary for Public Results
      const scorerDetails = submission.scorers.map(s => {
        const namePart = s.playerNumber ? `#${s.playerNumber} ${s.playerName}` : s.playerName;
        return `${namePart} (${s.goals})`;
      }).join(', ');
      
      const cardDetails = submission.cards?.map(c => {
        const namePart = c.playerNumber ? `#${c.playerNumber} ${c.playerName}` : c.playerName;
        return `${c.type === 'yellow' ? '🟨' : '🟥'} ${namePart}`;
      }).join(' | ');

      const penaltyDetails = (submission.homePenaltyScore !== undefined && submission.awayPenaltyScore !== undefined) 
        ? ` (Pen: ${submission.homePenaltyScore}-${submission.awayPenaltyScore})` 
        : '';

      const scorersSummary = [
        scorerDetails ? `Goles: ${scorerDetails}` : '',
        cardDetails ? `Tarjetas: ${cardDetails}` : '',
        submission.comments ? `Nota: ${submission.comments}` : ''
      ].filter(Boolean).join(' | ');

      // 2. Update Match
      await firebaseService.updateDocument('matches', match.id, {
        status: 'completed',
        homeScore: submission.homeScore,
        awayScore: submission.awayScore,
        homePenaltyScore: submission.homePenaltyScore ?? null,
        awayPenaltyScore: submission.awayPenaltyScore ?? null,
        scorersSummary: (scorersSummary + penaltyDetails).substring(0, 500),
        scorers: submission.scorers
      });

      // 3. Update Teams Standings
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

      // 4. Update Player Stats (Create or update player by name/team)
      for (const scorer of submission.scorers) {
        if (!scorer.playerName) continue;
        
        // Find existing player by name and team
        const existingPlayer = players.find(p => 
          p.name.toLowerCase() === scorer.playerName?.toLowerCase() && 
          p.teamId === scorer.teamId
        );

        if (existingPlayer) {
          await firebaseService.updateDocument('players', existingPlayer.id, {
            goalsCount: increment(scorer.goals),
            number: scorer.playerNumber || existingPlayer.number || ''
          });
        } else {
          const newPlayerId = `p-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
          await firebaseService.createDocument('players', newPlayerId, {
            id: newPlayerId,
            name: scorer.playerName,
            teamId: scorer.teamId,
            divisionId: match.divisionId, // Add divisionId to player
            goalsCount: scorer.goals,
            number: scorer.playerNumber || ''
          });
        }
      }

      // 5. Update Submission Status (only if it exists, otherwise it's a manual admin entry)
      if (submission.id && submission.id !== 'undefined') {
        await firebaseService.updateDocument('submissions', submission.id, {
          status: 'approved'
        });
      } else {
        // For manual entries, create a submission record for audit
        const matchId = submission.matchId || 'unknown';
        const manualSubId = `manual-${matchId}-${Date.now()}`;
        await firebaseService.createDocument('submissions', manualSubId, {
          ...submission,
          id: manualSubId,
          status: 'approved'
        });
      }

      toast.success('¡Resultado de partido aprobado y estadísticas actualizadas!');
    } catch (error: any) {
      console.error('Error de aprobación:', error);
      toast.error('Error al aprobar: ' + (error.message || 'Error desconocido'));
    }
  };

  const handleReject = async (submission: MatchSubmission) => {
    try {
      if (!submission.id || submission.id === 'undefined') {
        throw new Error('No se puede rechazar una entrega sin un ID válido');
      }
      
      await firebaseService.updateDocument('submissions', submission.id, {
        status: 'rejected'
      });
      
      if (submission.matchId && submission.matchId !== 'undefined') {
        await firebaseService.updateDocument('matches', submission.matchId, {
          status: 'upcoming'
        });
      }
      
      toast.success('Entrega rechazada');
    } catch (error: any) {
      toast.error('Error al rechazar: ' + error.message);
    }
  };

  const reverseMatchStats = async (match: Match) => {
    if (match.status !== 'completed') return;

    const homeScore = match.homeScore || 0;
    const awayScore = match.awayScore || 0;

    const homeTeam = teams.find(t => t.id === match.homeTeamId);
    const awayTeam = teams.find(t => t.id === match.awayTeamId);

    if (homeTeam && awayTeam) {
      let homePoints = 0;
      let awayPoints = 0;
      let homeWon = 0, homeDrawn = 0, homeLost = 0;
      let awayWon = 0, awayDrawn = 0, awayLost = 0;

      if (homeScore > awayScore) {
        homePoints = 3; homeWon = 1; awayLost = 1;
      } else if (homeScore < awayScore) {
        awayPoints = 3; awayWon = 1; homeLost = 1;
      } else {
        homePoints = 1; awayPoints = 1; homeDrawn = 1; awayDrawn = 1;
      }

      await firebaseService.updateDocument('teams', homeTeam.id, {
        played: increment(-1),
        won: increment(-homeWon),
        drawn: increment(-homeDrawn),
        lost: increment(-homeLost),
        goalsFor: increment(-homeScore),
        goalsAgainst: increment(-awayScore),
        goalDifference: increment(-(homeScore - awayScore)),
        points: increment(-homePoints)
      });

      await firebaseService.updateDocument('teams', awayTeam.id, {
        played: increment(-1),
        won: increment(-awayWon),
        drawn: increment(-awayDrawn),
        lost: increment(-awayLost),
        goalsFor: increment(-awayScore),
        goalsAgainst: increment(-homeScore),
        goalDifference: increment(-(awayScore - homeScore)),
        points: increment(-awayPoints)
      });
    }

    let scorersToReverse = match.scorers;
    if (!scorersToReverse) {
      const sub = submissions.find(s => s.matchId === match.id && s.status === 'approved');
      if (sub) scorersToReverse = sub.scorers;
    }

    if (scorersToReverse) {
      for (const scorer of scorersToReverse) {
        if (!scorer.playerName) continue;
        const player = players.find(p => 
          p.name.toLowerCase() === scorer.playerName?.toLowerCase() && 
          p.teamId === scorer.teamId
        );
        if (player) {
          await firebaseService.updateDocument('players', player.id, {
            goalsCount: increment(-scorer.goals)
          });
        }
      }
    }

    const relatedSub = submissions.find(s => s.matchId === match.id);
    if (relatedSub) {
      await firebaseService.deleteDocument('submissions', relatedSub.id);
    }
  };

  const clearAllMatchesInDivision = async () => {
    const divisionMatches = matches.filter(m => m.divisionId === selectedDivisionId);
    if (divisionMatches.length === 0) return toast.info("No matches to clear");
    
    if (!confirm(`ADVERTENCIA: Esto borrará TODOS los ${divisionMatches.length} partidos en la división actual. ¿Estás seguro?`)) return;
    
    const toastId = toast.loading("Borrando partidos de la división...");
    try {
      const promises = divisionMatches.map(m => firebaseService.deleteDocument('matches', m.id));
      await Promise.all(promises);
      toast.success("Partidos de la división borrados con éxito", { id: toastId });
    } catch (error) {
      toast.error("Error al borrar todos los partidos", { id: toastId });
    }
  };

  const toggleMatchSelection = (id: string) => {
    const next = new Set(selectedMatches);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedMatches(next);
  };

  const bulkDeleteMatches = async () => {
    if (selectedMatches.size === 0) return;
    
    const matchesToDelete = (Array.from(selectedMatches) as string[])
      .map(id => matches.find(m => m.id === id))
      .filter(Boolean) as Match[];
    
    const completedCount = matchesToDelete.filter(m => m.status === 'completed').length;
    
    let warning = `¿Estás seguro de que deseas borrar los ${selectedMatches.size} partidos seleccionados? Esto no se puede deshacer.`;
    if (completedCount > 0) {
      warning = `ADVERTENCIA: ${completedCount} de los partidos seleccionados ya han sido publicados. Al borrarlos, se ELIMINARÁN sus estadísticas y se RESETEARÁ la tabla de posiciones a como estaba antes de estos juegos. ¿Deseas continuar?`;
    }

    if (!confirm(warning)) return;

    const toastId = toast.loading(`Borrando ${selectedMatches.size} partidos y revirtiendo estadísticas...`);
    try {
      for (const match of matchesToDelete) {
        if (match.status === 'completed') {
          await reverseMatchStats(match);
        }
        await firebaseService.deleteDocument('matches', match.id);
      }
      setSelectedMatches(new Set());
      toast.success(`${selectedMatches.size} partidos borrados y estadísticas revertidas con éxito`, { id: toastId });
    } catch (error: any) {
      console.error('Error al borrar en bloque:', error);
      toast.error('Error al borrar algunos partidos', { id: toastId });
    }
  };

  const deleteEntireJornada = async () => {
    const jornada = parseInt(selectedRound);
    if (isNaN(jornada)) return;

    const matchesInJornada = matches.filter(m => m.divisionId === selectedDivisionId && m.round === jornada);
    if (matchesInJornada.length === 0) {
      toast.info(`No se encontraron partidos en la Jornada ${jornada}`);
      return;
    }

    const completedCount = matchesInJornada.filter(m => m.status === 'completed').length;
    let warning = `¿Estás seguro de que deseas borrar los ${matchesInJornada.length} partidos de la Jornada ${jornada}?`;
    if (completedCount > 0) {
      warning = `ADVERTENCIA: ${completedCount} partidos de esta jornada ya han sido publicados. Al borrarla, se ELIMINARÁN sus estadísticas y se RESETEARÁ la tabla de posiciones a como estaba antes de estos juegos. ¿Deseas continuar?`;
    }

    if (!confirm(warning)) return;
    
    const toastId = toast.loading(`Borrando Jornada ${jornada} y revirtiendo estadísticas...`);
    try {
      for (const match of matchesInJornada) {
        if (match.status === 'completed') {
          await reverseMatchStats(match);
        }
        await firebaseService.deleteDocument('matches', match.id);
      }
      toast.success(`Jornada ${jornada} borrada y estadísticas revertidas`, { id: toastId });
      setSelectedRound('upcoming'); // Switch back to upcoming after deleting
    } catch (error: any) {
      console.error('Delete jornada error:', error);
      toast.error('Error al borrar la jornada completa', { id: toastId });
    }
  };

  if (loading) return <div className="text-center py-20">Loading admin panel...</div>;

  const pendingSubmissions = submissions.filter(s => s.status === 'pending');

  return (
    <div className="space-y-6 md:space-y-8 max-w-full overflow-hidden px-4 md:px-0 pb-12">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 overflow-hidden">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif italic font-bold text-primary-blue">Centro de Control Administrativo</h1>
          <p className="text-sm md:text-base text-grayish">Gestiona los datos de la liga y revisa reportes de partidos.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex items-center gap-2 border-slate-200 text-grayish hover:bg-slate-50">
            <Settings className="w-4 h-4" />
            Configuración
          </Button>
        </div>
      </header>

      <Tabs defaultValue="review" className="w-full">
        <div className="mb-6 -mx-1 px-1">
          <TabsList className="bg-transparent md:bg-slate-100 p-0 md:p-1 rounded-xl w-full md:w-fit border-none md:border md:border-slate-200 flex flex-wrap md:flex h-auto md:h-10 gap-2 md:gap-0 shadow-none md:shadow-sm">
            <TabsTrigger 
              value="review" 
              className="relative rounded-full md:rounded-lg border border-slate-200 md:border-none bg-white md:bg-transparent data-[state=active]:bg-primary-blue data-[state=active]:text-white transition-all text-[11px] md:text-sm px-4 md:px-5 py-2 md:py-0 font-bold shadow-sm md:shadow-none"
            >
              Revisiones
              {pendingSubmissions.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-danger-red text-[10px] text-white font-black border-2 border-white md:border-none">
                  {pendingSubmissions.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="teams" className="rounded-full md:rounded-lg border border-slate-200 md:border-none bg-white md:bg-transparent data-[state=active]:bg-primary-blue data-[state=active]:text-white transition-all text-[11px] md:text-sm px-4 md:px-5 py-2 md:py-0 font-bold shadow-sm md:shadow-none">Equipos</TabsTrigger>
            <TabsTrigger value="matches" className="rounded-full md:rounded-lg border border-slate-200 md:border-none bg-white md:bg-transparent data-[state=active]:bg-primary-blue data-[state=active]:text-white transition-all text-[11px] md:text-sm px-4 md:px-5 py-2 md:py-0 font-bold shadow-sm md:shadow-none">Calendario</TabsTrigger>
            <TabsTrigger value="generator" className="rounded-full md:rounded-lg border border-slate-200 md:border-none bg-white md:bg-transparent data-[state=active]:bg-primary-blue data-[state=active]:text-white transition-all flex items-center justify-center gap-1.5 text-[11px] md:text-sm px-4 md:px-5 py-2 md:py-0 font-bold shadow-sm md:shadow-none">
              <Wand2 className="w-3 md:w-3.5 h-3 md:h-3.5" />
              Generador
            </TabsTrigger>
            {isSuperAdmin && (
              <>
                <TabsTrigger value="users" className="rounded-full md:rounded-lg border border-slate-200 md:border-none bg-white md:bg-transparent data-[state=active]:bg-primary-blue data-[state=active]:text-white transition-all text-[11px] md:text-sm px-4 md:px-5 py-2 md:py-0 font-bold shadow-sm md:shadow-none">Personal</TabsTrigger>
                <TabsTrigger value="system" className="rounded-full md:rounded-lg border border-slate-200 md:border-none bg-white md:bg-transparent data-[state=active]:bg-primary-blue data-[state=active]:text-white transition-all text-[11px] md:text-sm px-4 md:px-5 py-2 md:py-0 font-bold shadow-sm md:shadow-none">Sistema</TabsTrigger>
              </>
            )}
          </TabsList>
        </div>

        <div className="mt-8">
           <DivisionSelector 
             selectedDivisionId={selectedDivisionId} 
             onSelect={setSelectedDivisionId} 
           />
        </div>

        <TabsContent value="review" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8">
            <div className="space-y-6">
              <div className="panel-header mb-6">
                <h2 className="text-2xl font-serif text-primary-blue">Aprobaciones de Partidos</h2>
                <p className="text-sm text-grayish">Revisa los resultados enviados por los árbitros</p>
              </div>
              
              <div className="space-y-4">
                {pendingSubmissions.filter(s => {
                  const m = matches.find(match => match.id === s.matchId);
                  return m?.divisionId === selectedDivisionId;
                }).length === 0 ? (
                  <Card className="bg-white border-dashed border-2 border-slate-200 rounded-[24px]">
                    <CardContent className="flex flex-col items-center justify-center py-12 text-grayish">
                      <CheckCircle2 className="w-12 h-12 mb-4 opacity-20" />
                      <p className="font-medium text-center">No hay reportes de partidos pendientes para esta división.</p>
                    </CardContent>
                  </Card>
                ) : (
                  pendingSubmissions
                    .filter(s => {
                      const m = matches.find(match => match.id === s.matchId);
                      return m?.divisionId === selectedDivisionId;
                    })
                    .map(sub => {
                      const match = matches.find(m => m.id === sub.matchId);
                      const homeTeam = teams.find(t => t.id === match?.homeTeamId);
                      const awayTeam = teams.find(t => t.id === match?.awayTeamId);
                      const referee = users.find(u => u.uid === sub.refereeId);

                      return (
                        <Card key={sub.id} className="rounded-[24px] border border-slate-100 shadow-lg shadow-slate-200/40 bg-white overflow-hidden">
                          <CardContent className="p-6">
                            <div className="match-meta flex justify-between text-[10px] font-black text-grayish uppercase tracking-widest border-b border-slate-50 pb-3 mb-4">
                              <span>Árb: {referee?.name || 'Desconocido'}</span>
                              <span>{format(new Date(sub.timestamp), 'MMM d')}</span>
                            </div>
                            
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex-1 text-center">
                                <p className="font-black text-primary-blue text-xs md:text-sm">{homeTeam?.name}</p>
                              </div>
                              <div className="bg-slate-100 px-3 md:px-4 py-1.5 md:py-2 rounded-2xl font-black text-accent-blue text-sm md:text-lg mx-2 md:mx-4 border border-slate-200">
                                {sub.homeScore} - {sub.awayScore}
                              </div>
                              <div className="flex-1 text-center">
                                <p className="font-black text-primary-blue text-xs md:text-sm">{awayTeam?.name}</p>
                              </div>
                            </div>

                          {(sub.homePenaltyScore !== undefined || sub.awayPenaltyScore !== undefined) && (
                            <div className="text-center mb-6">
                              <Badge variant="outline" className="bg-accent-blue/5 text-accent-blue border-accent-blue/20 italic font-bold">
                                Penales: {sub.homePenaltyScore || 0} - {sub.awayPenaltyScore || 0}
                              </Badge>
                            </div>
                          )}

                          <div className="space-y-3 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                            <h4 className="text-[10px] font-black text-grayish uppercase tracking-widest mb-1">Goleadores</h4>
                            {sub.scorers.map((s, i) => {
                              return (
                                <div key={i} className="text-[12px] flex items-center justify-between text-primary-blue font-medium">
                                  <span>{s.playerNumber ? `#${s.playerNumber} ` : ''}{s.playerName}</span>
                                  <span className="font-black text-accent-blue bg-white px-2 py-0.5 rounded border border-slate-100 italic">x{s.goals}</span>
                                </div>
                              );
                            })}
                            {sub.scorers.length === 0 && <p className="text-[11px] text-grayish italic">Sin goles registrados</p>}
                            
                            <h4 className="text-[10px] font-black text-grayish uppercase tracking-widest mt-4 mb-1">Tarjetas</h4>
                            {sub.cards?.map((card, i) => {
                              return (
                                <div key={i} className="text-[12px] flex items-center justify-between text-primary-blue font-medium">
                                  <span>{card.playerNumber ? `#${card.playerNumber} ` : ''}{card.playerName}</span>
                                  <Badge className={card.type === 'yellow' ? 'bg-amber-100 text-amber-600 border-amber-200' : 'bg-rose-100 text-rose-600 border-rose-200'}>
                                    {card.type === 'yellow' ? 'Amarilla' : 'Roja'}
                                  </Badge>
                                </div>
                              );
                            })}
                            {(!sub.cards || sub.cards.length === 0) && <p className="text-[11px] text-grayish italic">Sin tarjetas registradas</p>}

                            {sub.comments && (
                              <>
                                <h4 className="text-[10px] font-black text-grayish uppercase tracking-widest mt-4 mb-1">Observaciones</h4>
                                <p className="text-[11px] text-slate-600 bg-white p-2 rounded border border-slate-100">{sub.comments}</p>
                              </>
                            )}
                          </div>

                          <div className="flex gap-2 md:gap-3">
                            <Button variant="outline" className="flex-1 rounded-xl bg-slate-50 text-danger-red border-slate-200 hover:bg-red-50 font-bold text-[11px] md:text-sm" onClick={() => handleReject(sub)}>
                              Rechazar
                            </Button>
                            <Button className="flex-1 rounded-xl bg-primary-blue hover:bg-primary-blue/90 text-white font-bold text-[11px] md:text-sm" onClick={() => handleApprove(sub)}>
                              Aprobar y Sinc.
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            </div>

            <div className="bg-slate-100 rounded-[32px] p-4 sm:p-8 flex flex-col min-h-[600px] border border-slate-200 overflow-hidden">
              <div className="bg-primary-blue text-white px-3 py-1 rounded-full text-[10px] font-black uppercase self-start mb-6 tracking-widest">
                Vista Previa en Vivo
              </div>
              
              <div className="panel-header mb-8">
                <h2 className="text-3xl md:text-4xl font-serif text-primary-blue mb-2">Tabla: {DIVISIONS.find(d => d.id === selectedDivisionId)?.name}</h2>
                <p className="text-grayish font-medium">Resumen de Posiciones de la División</p>
              </div>

              <div className="bg-white rounded-2xl overflow-x-auto shadow-xl shadow-slate-200/50 flex-1 border border-slate-100 no-scrollbar">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50 hover:bg-slate-50 text-[9px] md:text-[11px] uppercase font-black whitespace-nowrap">
                      <TableHead className="w-6 md:w-10 text-grayish px-1 md:pl-4">#</TableHead>
                      <TableHead className="text-grayish px-1 md:px-4 min-w-[60px]">Equipo</TableHead>
                      <TableHead className="text-center text-grayish px-0.5 md:px-2">PJ</TableHead>
                      <TableHead className="text-center text-grayish px-0.5 md:px-2">JG</TableHead>
                      <TableHead className="text-center text-grayish px-0.5 md:px-2">JE</TableHead>
                      <TableHead className="text-center text-grayish px-0.5 md:px-2">JP</TableHead>
                      <TableHead className="text-center text-grayish px-0.5 md:px-2">GF</TableHead>
                      <TableHead className="text-center text-grayish px-0.5 md:px-2">GC</TableHead>
                      <TableHead className="text-center text-grayish px-0.5 md:px-2">DG</TableHead>
                      <TableHead className="text-center text-accent-blue px-1 md:px-4">PTS</TableHead>
                      <TableHead className="w-10 px-1 md:pr-4"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedTeamsList.map((team, index) => (
                      <TableRow key={team.id} className="border-b border-slate-50 text-[10px] md:text-sm">
                        <TableCell className="text-grayish font-bold px-1 md:pl-4">{index + 1}</TableCell>
                        <TableCell className="font-black text-primary-blue whitespace-nowrap px-1 md:px-4 truncate max-w-[60px] sm:max-w-[100px] md:max-w-none">
                          {team.name}
                        </TableCell>
                        <TableCell className="text-center font-medium px-0.5 md:px-2 text-grayish text-[10px] md:text-sm">{team.played}</TableCell>
                        <TableCell className="text-center font-medium px-0.5 md:px-2 text-grayish text-[10px] md:text-sm">{team.won || 0}</TableCell>
                        <TableCell className="text-center font-medium px-0.5 md:px-2 text-grayish text-[10px] md:text-sm">{team.drawn || 0}</TableCell>
                        <TableCell className="text-center font-medium px-0.5 md:px-2 text-grayish text-[10px] md:text-sm">{team.lost || 0}</TableCell>
                        <TableCell className="text-center font-medium px-0.5 md:px-2 text-grayish text-[10px] md:text-sm">{team.goalsFor || 0}</TableCell>
                        <TableCell className="text-center font-medium px-0.5 md:px-2 text-grayish text-[10px] md:text-sm">{team.goalsAgainst || 0}</TableCell>
                        <TableCell className={`text-center font-bold px-0.5 md:px-2 text-[10px] md:text-sm ${(team.goalDifference || 0) > 0 ? 'text-dusk-blue' : (team.goalDifference || 0) < 0 ? 'text-danger-red' : 'text-grayish'}`}>
                          {(team.goalDifference || 0) > 0 ? `+${team.goalDifference}` : team.goalDifference}
                        </TableCell>
                        <TableCell className="text-center font-black text-accent-blue text-[12px] md:text-lg px-1 md:px-4">{team.points}</TableCell>
                        <TableCell className="px-1 md:pr-4 text-right">
                          <Dialog>
                            <DialogTrigger 
                              render={
                                <Button variant="outline" size="icon" className="h-9 w-9 text-prussian-blue border-prussian-blue/20 hover:bg-prussian-blue hover:text-white rounded-lg shadow-sm transition-all bg-slate-50" />
                              }
                            >
                              <Edit2 className="w-5 h-5 stroke-[3]" />
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Editar Estadísticas: {team.name}</DialogTitle>
                              </DialogHeader>
                              <EditTeamStatsForm 
                                team={team} 
                                onUpdate={async (data) => {
                                  try {
                                    await firebaseService.updateDocument('teams', team.id, data);
                                    toast.success('Estadísticas actualizadas!');
                                  } catch (error) {
                                    toast.error('Error al actualizar estadísticas');
                                  }
                                }} 
                              />
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    ))}
                    {sortedTeamsList.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="py-20 text-center text-grayish italic">
                          No se encontraron equipos para esta división
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {pendingSubmissions.length > 0 && (
                <div className="bg-success-green/10 text-success-green rounded-2xl p-5 mt-6 text-sm flex items-center gap-4 border border-success-green/20">
                  <div className="w-3 h-3 bg-success-green rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                  <span className="font-bold">
                    La aprobación actualizará la tabla para <strong>{teams.find(t => t.id === matches.find(m => m.id === pendingSubmissions[0].matchId)?.homeTeamId)?.name}</strong> y <strong>{teams.find(t => t.id === matches.find(m => m.id === pendingSubmissions[0].matchId)?.awayTeamId)?.name}</strong>.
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
                <CardTitle className="font-serif text-2xl md:text-3xl text-primary-blue">Equipos de la Liga</CardTitle>
                <CardDescription className="text-grayish font-medium">Gestiona equipos y sus plantillas</CardDescription>
              </div>
              <Dialog>
                <DialogTrigger render={
                  <Button size="sm" className="bg-primary-blue hover:bg-primary-blue/90 text-white gap-2 rounded-full px-4 md:px-6 font-bold h-9 md:h-10 text-xs md:text-sm">
                    <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Agregar Equipo</span><span className="sm:hidden">Agregar</span>
                  </Button>
                } />
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Agregar Nuevo Equipo</DialogTitle>
                  </DialogHeader>
                  <AddTeamForm onAdd={async (name: string, divisionId: DivisionId) => {
                    const id = name.toLowerCase().replace(/\s+/g, '-');
                    await firebaseService.createDocument('teams', id, {
                      id,
                      name,
                      divisionId,
                      played: 0, won: 0, drawn: 0, lost: 0,
                      goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0,
                      order: teams.length + 1
                    });
                    toast.success('¡Equipo agregado!');
                  }} />
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto no-scrollbar">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50 hover:bg-slate-50/50 text-[9px] md:text-[11px] uppercase font-black whitespace-nowrap">
                    <TableHead className="pl-4 md:pl-8 text-ink-black/40">Nombre del Equipo</TableHead>
                    <TableHead className="text-center px-0.5 md:px-1 text-ink-black/40">PJ</TableHead>
                    <TableHead className="text-center px-0.5 md:px-1 text-ink-black/40">JG</TableHead>
                    <TableHead className="text-center px-0.5 md:px-1 text-ink-black/40">JE</TableHead>
                    <TableHead className="text-center px-0.5 md:px-1 text-ink-black/40">JP</TableHead>
                    <TableHead className="text-center px-0.5 md:px-1 text-ink-black/40">GF</TableHead>
                    <TableHead className="text-center px-0.5 md:px-1 text-ink-black/40">GC</TableHead>
                    <TableHead className="text-center px-0.5 md:px-1 text-ink-black/40">DG</TableHead>
                    <TableHead className="text-center px-0.5 md:px-1 text-ink-black/40 text-accent-blue">PTS</TableHead>
                    <TableHead className="text-right pr-4 md:pr-8 text-ink-black/40">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedTeamsList.map(team => (
                    <TableRow key={team.id} className="border-b border-slate-50 hover:bg-slate-50/30 transition-colors text-[10px] md:text-sm">
                      <TableCell className="font-black text-primary-blue text-[11px] md:text-lg pl-4 md:pl-8 truncate max-w-[80px] md:max-w-none">{team.name}</TableCell>
                      <TableCell className="text-center font-medium px-0.5 md:px-1 text-grayish">{team.played}</TableCell>
                      <TableCell className="text-center font-medium px-0.5 md:px-1 text-grayish">{team.won || 0}</TableCell>
                      <TableCell className="text-center font-medium px-0.5 md:px-1 text-grayish">{team.drawn || 0}</TableCell>
                      <TableCell className="text-center font-medium px-0.5 md:px-1 text-grayish">{team.lost || 0}</TableCell>
                      <TableCell className="text-center font-medium px-0.5 md:px-1 text-grayish">{team.goalsFor || 0}</TableCell>
                      <TableCell className="text-center font-medium px-0.5 md:px-1 text-grayish">{team.goalsAgainst || 0}</TableCell>
                      <TableCell className="text-center font-medium px-0.5 md:px-1 text-grayish">{team.goalDifference}</TableCell>
                      <TableCell className="text-center font-black text-accent-blue text-xs md:text-xl px-0.5 md:px-1">{team.points}</TableCell>
                      <TableCell className="text-right pr-4 md:pr-8">
                        <div className="flex justify-end gap-1 md:gap-2">
                          <Dialog>
                            <DialogTrigger 
                              render={
                                <Button variant="outline" size="sm" className="h-8 md:h-9 px-2 md:px-3 text-[10px] md:text-xs text-secondary-blue border-secondary-blue/20 hover:bg-secondary-blue hover:text-white font-bold">
                                  Editar
                                </Button>
                              }
                            />
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Editar Estadísticas: {team.name}</DialogTitle>
                              </DialogHeader>
                              <EditTeamStatsForm 
                                team={team} 
                                onUpdate={async (data) => {
                                  try {
                                    await firebaseService.updateDocument('teams', team.id, data);
                                    toast.success('¡Estadísticas actualizadas!');
                                  } catch (error) {
                                    toast.error('Error al actualizar estadísticas');
                                  }
                                }} 
                              />
                            </DialogContent>
                          </Dialog>
                          <Button variant="ghost" size="sm" className="h-8 md:h-9 px-2 md:px-3 text-[10px] md:text-xs text-danger-red hover:bg-red-50 font-bold" onClick={() => {
                            if (confirm(`¿Borrar equipo ${team.name}?`)) firebaseService.deleteDocument('teams', team.id);
                          }}>Borrar</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {sortedTeamsList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={10} className="py-20 text-center text-grayish italic">No hay equipos en esta división</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="matches" className="mt-8">
          <Card className="rounded-[24px] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden bg-white">
            <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between py-6 gap-4">
              <div>
                <CardTitle className="font-serif text-2xl md:text-3xl text-primary-blue">Calendario de Partidos</CardTitle>
                <CardDescription className="text-grayish font-medium">Gestiona partidos próximos y pasados</CardDescription>
              </div>
              <div className="flex flex-wrap items-center gap-2 md:gap-3">
                {selectedMatches.size > 0 && (
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="gap-2 rounded-full px-4 font-bold h-9 md:h-10 text-[11px] md:text-sm"
                    onClick={bulkDeleteMatches}
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Borrar ({selectedMatches.size})
                  </Button>
                )}
                {!isNaN(parseInt(selectedRound)) && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="text-danger-red border-danger-red/20 hover:bg-danger-red/10 gap-2 rounded-full px-4 font-bold h-9 md:h-10 text-[11px] md:text-sm"
                    onClick={deleteEntireJornada}
                  >
                    <XCircle className="w-3.5 h-3.5" /> Borrar Jornada {selectedRound}
                  </Button>
                )}
                <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border-2 border-slate-100 h-9 md:h-10 shadow-sm">
                  <Filter className="w-3 md:w-3.5 h-3 md:h-3.5 text-grayish" />
                  <select 
                    className="text-[10px] md:text-xs font-black uppercase text-prussian-blue bg-transparent outline-none cursor-pointer"
                    value={selectedRound}
                    onChange={(e) => setSelectedRound(e.target.value)}
                  >
                    <option value="upcoming">Próxima Jornada</option>
                    <option value="last">Última Jornada</option>
                    <option value="all">Ver Todo</option>
                    {roundsList.map(r => (
                      <option key={r} value={r.toString()}>Jornada {r}</option>
                    ))}
                  </select>
                </div>
                <Dialog>
                  <DialogTrigger render={
                    <Button size="sm" className="bg-primary-blue hover:bg-primary-blue/90 text-white gap-2 rounded-full px-4 md:px-6 font-bold h-9 md:h-10 text-xs md:text-sm shadow-md">
                      <Plus className="w-4 h-4" /> <span className="hidden sm:inline">Agregar Partido</span><span className="sm:hidden">Partido</span>
                    </Button>
                  } />
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Programar Nuevo Partido</DialogTitle>
                    </DialogHeader>
                    <AddMatchForm 
                      teams={teams} 
                      referees={users.filter(u => u.role === 'referee')} 
                      fields={fields}
                      existingMatches={matches}
                      onAdd={async (matchData: any) => {
                        await firebaseService.addDocument('matches', {
                          ...matchData,
                          status: 'upcoming'
                        });
                        toast.success('¡Partido programado!');
                      }} 
                    />
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto no-scrollbar">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                    <TableHead className="w-10 md:w-12 pl-4 md:pl-8">
                      <input 
                        type="checkbox" 
                        className="rounded border-slate-300"
                        onChange={(e) => {
                          const shownMatches = matches
                            .filter(m => m.divisionId === selectedDivisionId)
                            .filter(m => {
                              if (selectedRound === 'all') return true;
                              if (selectedRound === 'upcoming') return m.round === currentRoundInfo.upcomingRound || (!m.round && m.status === 'upcoming');
                              if (selectedRound === 'last') return m.round === currentRoundInfo.lastRound;
                              return m.round === parseInt(selectedRound);
                            });
                          
                          if (e.target.checked) {
                            setSelectedMatches(new Set([...selectedMatches, ...shownMatches.map(m => m.id)]));
                          } else {
                            const next = new Set(selectedMatches);
                            shownMatches.forEach(m => next.delete(m.id));
                            setSelectedMatches(next);
                          }
                        }}
                        checked={matches
                          .filter(m => m.divisionId === selectedDivisionId)
                          .filter(m => {
                            if (selectedRound === 'all') return true;
                            if (selectedRound === 'upcoming') return m.round === currentRoundInfo.upcomingRound || (!m.round && m.status === 'upcoming');
                            if (selectedRound === 'last') return m.round === currentRoundInfo.lastRound;
                            return m.round === parseInt(selectedRound);
                          })
                          .every(m => selectedMatches.has(m.id)) && matches.filter(m => m.divisionId === selectedDivisionId).length > 0}
                      />
                    </TableHead>
                    <TableHead className="text-grayish text-[10px] md:text-[11px] uppercase font-black">Jor.</TableHead>
                    <TableHead className="text-grayish text-[10px] md:text-[11px] uppercase font-black">Fecha</TableHead>
                    <TableHead className="text-grayish text-[10px] md:text-[11px] uppercase font-black">Encuentro</TableHead>
                    <TableHead className="text-grayish text-[10px] md:text-[11px] uppercase font-black text-center">Res.</TableHead>
                    <TableHead className="text-grayish text-[10px] md:text-[11px] uppercase font-black">Estado</TableHead>
                    <TableHead className="text-right text-grayish text-[10px] md:text-[11px] uppercase font-black pr-4 md:pr-8">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {matches
                    .filter(m => m.divisionId === selectedDivisionId)
                    .filter(m => {
                      if (selectedRound === 'all') return true;
                      if (selectedRound === 'upcoming') return m.round === currentRoundInfo.upcomingRound || (!m.round && m.status === 'upcoming');
                      if (selectedRound === 'last') return m.round === currentRoundInfo.lastRound;
                      return m.round === parseInt(selectedRound);
                    })
                    .sort((a, b) => {
                      if (selectedRound === 'all' || selectedRound === 'last' || selectedRound === 'upcoming') {
                         return new Date(b.date).getTime() - new Date(a.date).getTime();
                      }
                      return new Date(a.date).getTime() - new Date(b.date).getTime();
                    })
                    .map(match => {
                    const home = teams.find(t => t.id === match.homeTeamId);
                    const away = teams.find(t => t.id === match.awayTeamId);
                    return (
                      <TableRow key={match.id} className={`border-b border-slate-50 transition-colors ${selectedMatches.has(match.id) ? 'bg-primary-blue/5' : 'hover:bg-slate-50/30'}`}>
                        <TableCell className="pl-4 md:pl-8">
                          <input 
                            type="checkbox" 
                            className="rounded border-slate-300"
                            checked={selectedMatches.has(match.id)}
                            onChange={() => toggleMatchSelection(match.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-slate-100 text-grayish border-none font-black text-[9px] md:text-[10px]">
                            J{match.round || '-'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-[10px] md:text-[11px] text-grayish font-black uppercase tracking-widest whitespace-nowrap">
                          {format(new Date(match.date), 'MMM d, HH:mm')}
                        </TableCell>
                        <TableCell className="font-black text-primary-blue text-xs md:text-sm lg:text-lg whitespace-nowrap">
                          {home?.name} <span className="text-slate-300 font-medium mx-1 md:mx-2">vs</span> {away?.name}
                        </TableCell>
                        <TableCell className="font-bold text-accent-blue whitespace-nowrap text-[10px] md:text-sm lg:text-base text-center">
                          {match.status === 'completed' ? `${match.homeScore} - ${match.awayScore}` : '-'}
                        </TableCell>
                        <TableCell>
                          <Badge className={
                            match.status === 'completed' ? 'bg-primary-blue text-white border-none text-[9px] md:text-[10px]' : 
                            match.status === 'pending' ? 'bg-amber-100 text-amber-600 border-none text-[9px] md:text-[10px]' : 
                            'bg-accent-blue/10 text-accent-blue border-none text-[9px] md:text-[10px]'
                          }>
                            {match.status === 'completed' ? 'Terminado' : match.status === 'pending' ? 'Pendiente' : 'Próximo'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right pr-4 md:pr-8">
                          <div className="flex justify-end gap-1 md:gap-2">
                            <Dialog>
                                <DialogTrigger render={
                                  <Button variant="outline" size="icon" className="h-7 w-7 md:h-8 md:w-8 text-primary-blue border-slate-200 hover:bg-slate-50 rounded-lg shadow-sm">
                                    <Edit2 className="w-3 md:w-4 h-3 md:h-4" />
                                  </Button>
                                } />
                                <DialogContent className="max-w-md">
                                  <DialogHeader>
                                    <DialogTitle>Editar Detalles del Partido</DialogTitle>
                                    <DialogDescription>Modifica la fecha, lugar o equipos.</DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4 py-4">
                                     <div className="space-y-2">
                                       <Label>Fecha y Hora</Label>
                                       <Input type="datetime-local" id={`date-${match.id}`} defaultValue={match.date} />
                                     </div>
                                     <div className="space-y-2">
                                       <Label>Ubicación</Label>
                                       <Input id={`loc-${match.id}`} defaultValue={match.location} />
                                     </div>
                                     <div className="space-y-2">
                                       <Label>Jornada (Round)</Label>
                                       <Input type="number" id={`round-${match.id}`} defaultValue={match.round} />
                                     </div>
                                     <Button className="w-full mt-4 bg-primary-blue hover:bg-ink-black text-white font-black rounded-xl h-11" onClick={async () => {
                                       const date = (document.getElementById(`date-${match.id}`) as HTMLInputElement).value;
                                       const location = (document.getElementById(`loc-${match.id}`) as HTMLInputElement).value;
                                       const round = parseInt((document.getElementById(`round-${match.id}`) as HTMLInputElement).value) || 0;
                                       
                                       if (!confirm("¿Deseas publicar estos cambios en la programación oficial?")) return;

                                       try {
                                         await firebaseService.updateDocument('matches', match.id, { date, location, round });
                                         toast.success('Detalles actualizados y publicados');
                                       } catch (e) {
                                         toast.error('Error al actualizar');
                                       }
                                     }}>Guardar y Publicar Cambios</Button>
                                     <p className="text-[10px] text-grayish italic text-center">Nota: Las estadísticas se actualizan solo mediante reportes de resultados.</p>
                                  </div>
                                </DialogContent>
                            </Dialog>
                            <Dialog>
                              <DialogTrigger render={
                                <Button variant="outline" size="icon" className="h-7 w-7 md:h-8 md:w-8 text-accent-blue border-accent-blue/20 hover:bg-accent-blue hover:text-white rounded-lg shadow-sm" title="Editar Resultado y Estadísticas">
                                  <ClipboardList className="w-3 md:w-4 h-3 md:h-4" />
                                </Button>
                              } />
                              <DialogContent className="max-w-2xl rounded-[32px] border-none shadow-2xl">
                                <DialogHeader>
                                  <DialogTitle className="font-serif text-2xl text-primary-blue">Reportar/Editar Resultado y Estadísticas</DialogTitle>
                                  <DialogDescription>
                                    Ingresa los detalles del partido. Si el partido ya estaba terminado, esto agregará un nuevo reporte para aprobación. 
                                    Nota: Al aprobar, se actualizarán automáticamente las tablas y goleadores.
                                  </DialogDescription>
                                </DialogHeader>
                                <ManualResultForm 
                                  match={match} 
                                  homeTeam={home}
                                  awayTeam={away}
                                  players={players}
                                  teams={teams}
                                  onSaveDraft={async (submissionData) => {
                                    try {
                                      // Deeply sanitize data to remove undefined fields that cause Firestore errors
                                      const deepSanitize = (obj: any): any => {
                                        if (Array.isArray(obj)) {
                                          return obj.map(v => deepSanitize(v));
                                        } else if (obj !== null && typeof obj === 'object') {
                                          return Object.fromEntries(
                                            Object.entries(obj)
                                              .filter(([_, v]) => v !== undefined)
                                              .map(([k, v]) => [k, deepSanitize(v)])
                                          );
                                        }
                                        return obj;
                                      };
                                      
                                      const cleanData = deepSanitize(submissionData);
                                      await firebaseService.createDocument('submissions', `manual-${match.id}-${Date.now()}`, cleanData);
                                      await firebaseService.updateDocument('matches', match.id, { status: 'pending' });
                                      toast.success('Borrador guardado para revisión');
                                    } catch (error) {
                                      toast.error('Error al guardar borrador');
                                    }
                                  }}
                                  onSave={async (submissionData) => {
                                    const deepSanitize = (obj: any): any => {
                                      if (Array.isArray(obj)) {
                                        return obj.map(v => deepSanitize(v));
                                      } else if (obj !== null && typeof obj === 'object') {
                                        return Object.fromEntries(
                                          Object.entries(obj)
                                            .filter(([_, v]) => v !== undefined)
                                            .map(([k, v]) => [k, deepSanitize(v)])
                                        );
                                      }
                                      return obj;
                                    };
                                    
                                    const cleanData = deepSanitize(submissionData);
                                    await handleApprove(cleanData as MatchSubmission);
                                  }}
                                />
                              </DialogContent>
                            </Dialog>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-7 md:h-8 px-2 md:px-3 text-[10px] md:text-xs text-danger-red border-danger-red/20 hover:bg-danger-red hover:text-white font-bold transition-all shadow-sm" 
                              onClick={async () => {
                                let warning = '¿Borrar partido?';
                                if (match.status === 'completed') {
                                  warning = '⚠️ ADVERTENCIA: Este partido ya ha sido publicado. Al borrarlo, se ELIMINARÁN sus estadísticas y se RESETEARÁ la tabla de posiciones a como estaba antes de este juego. ¿Deseas continuar?';
                                }
                                
                                if (confirm(warning)) {
                                  try {
                                    if (match.status === 'completed') {
                                      await reverseMatchStats(match);
                                    }
                                    await firebaseService.deleteDocument('matches', match.id);
                                    toast.success('Partido borrado y estadísticas revertidas');
                                  } catch (error) {
                                    toast.error('Error al borrar partido');
                                  }
                                }
                              }}
                            >
                              <Trash2 className="w-3 h-3 mr-1" /> <span className="hidden sm:inline">Borrar</span>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {matches.filter(m => m.divisionId === selectedDivisionId).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="py-20 text-center text-grayish italic">No hay partidos en esta división</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generator" className="mt-8">
          <ScheduleGenerator 
            teams={teams.filter(t => t.divisionId === selectedDivisionId)} 
            referees={users.filter(u => u.role === 'referee')} 
            divisionId={selectedDivisionId}
          />
        </TabsContent>

        {isSuperAdmin && (
          <>
            <TabsContent value="users" className="mt-8">
              <Card className="rounded-[24px] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden bg-white">
                <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-row items-center justify-between py-6">
                  <div>
                    <CardTitle className="font-serif text-2xl md:text-3xl text-primary-blue">Personal de la Liga</CardTitle>
                    <CardDescription className="text-grayish font-medium">Gestiona árbitros y administradores</CardDescription>
                  </div>
                  <Dialog>
                    <DialogTrigger render={
                      <Button size="sm" className="bg-primary-blue hover:bg-primary-blue/90 text-white gap-2 rounded-full px-4 md:px-6 font-bold h-9 md:h-10 text-xs md:text-sm">
                        <UserPlus className="w-4 h-4" /> <span className="hidden sm:inline">Agregar Personal</span><span className="sm:hidden">Personal</span>
                      </Button>
                    } />
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Agregar Personal de la Liga</DialogTitle>
                      </DialogHeader>
                      <AddUserForm onAdd={async (userData: any) => {
                        await firebaseService.createDocument('users', userData.uid, userData);
                        toast.success('¡Personal agregado!');
                      }} />
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent className="p-0 overflow-x-auto no-scrollbar">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                        <TableHead className="text-grayish text-[11px] uppercase font-black pl-4 md:pl-8">Nombre</TableHead>
                        <TableHead className="text-grayish text-[11px] uppercase font-black">Email</TableHead>
                        <TableHead className="text-grayish text-[11px] uppercase font-black">Rol</TableHead>
                        <TableHead className="text-right text-grayish text-[11px] uppercase font-black pr-4 md:pr-8">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map(user => (
                        <TableRow key={user.uid} className="border-b border-slate-50 hover:bg-slate-50/30 transition-colors">
                          <TableCell className="font-black text-primary-blue text-sm md:text-lg pl-4 md:pl-8 whitespace-nowrap">{user.name}</TableCell>
                          <TableCell className="text-grayish font-medium italic text-[11px] md:text-sm whitespace-nowrap">{user.email}</TableCell>
                          <TableCell>
                            <Badge className={user.role === 'admin' ? 'bg-primary-blue text-white border-none text-[9px] md:text-[10px]' : 'bg-slate-100 text-primary-blue border-none text-[9px] md:text-[10px]'}>
                              {user.role === 'admin' ? 'Administrador' : 'Árbitro'}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right pr-4 md:pr-8">
                            {user.email !== 'gusmata722@gmail.com' && (
                              <Button variant="ghost" size="sm" className="text-danger-red hover:text-red-700 font-bold text-xs" onClick={() => {
                                if (confirm(`¿Eliminar a ${user.name}?`)) firebaseService.deleteDocument('users', user.uid);
                              }}>Eliminar</Button>
                            )}
                            {user.email === 'gusmata722@gmail.com' && (
                              <span className="text-[10px] text-grayish font-bold">Principal</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="system" className="mt-8">
              <Tabs defaultValue="seed" className="w-full">
                <TabsList className="bg-slate-100/50 p-1 rounded-xl mb-6 flex w-full max-w-md mx-auto">
                  <TabsTrigger value="seed" className="flex-1 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Datos de Semilla (Seed)</TabsTrigger>
                  <TabsTrigger value="fields" className="flex-1 rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm">Campos y Canchas</TabsTrigger>
                </TabsList>
                <TabsContent value="seed">
                  <SeedData />
                  
                  <Card className="rounded-[24px] border-slate-200 shadow-xl overflow-hidden bg-white mt-8">
                    <CardHeader className="bg-red-50 border-b border-red-100">
                      <CardTitle className="text-xl font-serif text-danger-red flex items-center gap-2">
                        <Database className="w-5 h-5" /> Mantenimiento y Fase de Pruebas
                      </CardTitle>
                      <CardDescription>Usa estas herramientas para limpiar datos de prueba.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row gap-4">
                        <Button 
                          variant="outline" 
                          className="border-danger-red text-danger-red hover:bg-danger-red/5 flex-1 h-12 font-bold"
                          onClick={clearAllMatchesInDivision}
                        >
                          <Trash2 className="w-4 h-4 mr-2" /> Borrar Todos los Partidos {DIVISIONS.find(d => d.id === selectedDivisionId)?.name}
                        </Button>
                        <Button 
                          variant="outline" 
                          className="border-slate-200 text-grayish hover:bg-slate-50 flex-1 h-12 font-bold"
                          onClick={() => {
                            const divisionTeams = teams.filter(t => t.divisionId === selectedDivisionId);
                            if (confirm(`¿Reiniciar estadísticas para los ${divisionTeams.length} equipos en esta división?`)) {
                               divisionTeams.forEach(t => firebaseService.updateDocument('teams', t.id, {
                                 played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, goalDifference: 0, points: 0
                               }));
                               toast.success("Estadísticas reiniciadas");
                            }
                          }}
                        >
                          Resetear Estadísticas de Equipos
                        </Button>
                        <Button 
                          variant="outline" 
                          className="border-primary-blue text-primary-blue hover:bg-primary-blue/5 flex-1 h-12 font-bold"
                          onClick={async () => {
                            const statsToApply = [
                              { name: 'LOBOS', played: 14, won: 12, drawn: 1, lost: 1, gf: 35, gc: 9, dg: 26, pts: 37 },
                              { name: 'DEP GUERRERO', played: 14, won: 11, drawn: 1, lost: 2, gf: 53, gc: 13, dg: 40, pts: 34 },
                              { name: 'JAGUARES', played: 14, won: 10, drawn: 2, lost: 2, gf: 37, gc: 13, dg: 24, pts: 32 },
                              { name: 'LOS COCHOS', played: 14, won: 9, drawn: 2, lost: 3, gf: 40, gc: 22, dg: 18, pts: 29 },
                              { name: 'FC MESA', played: 14, won: 9, drawn: 2, lost: 3, gf: 33, gc: 17, dg: 16, pts: 29 },
                              { name: 'ALEBRIJES', played: 14, won: 9, drawn: 1, lost: 4, gf: 50, gc: 22, dg: 28, pts: 28 },
                              { name: 'ORIZABA', played: 14, won: 9, drawn: 0, lost: 5, gf: 43, gc: 26, dg: 17, pts: 27 },
                              { name: 'NUTMEG CITY', played: 14, won: 8, drawn: 2, lost: 4, gf: 34, gc: 12, dg: 22, pts: 26 },
                              { name: 'SDT FC', played: 10, won: 5, drawn: 1, lost: 4, gf: 16, gc: 14, dg: 2, pts: 19 },
                              { name: 'BARCA', played: 13, won: 6, drawn: 0, lost: 7, gf: 27, gc: 25, dg: 2, pts: 18 },
                              { name: 'CANABICOS', played: 14, won: 5, drawn: 3, lost: 6, gf: 22, gc: 32, dg: -10, pts: 18 },
                              { name: 'TZICATLAN', played: 13, won: 5, drawn: 2, lost: 6, gf: 28, gc: 27, dg: 1, pts: 17 },
                              { name: 'HONG KONG SC', played: 10, won: 5, drawn: 2, lost: 3, gf: 14, gc: 16, dg: -2, pts: 17 },
                              { name: 'MICTLAN', played: 14, won: 5, drawn: 2, lost: 7, gf: 20, gc: 28, dg: -8, pts: 17 },
                              { name: 'LOS VAGOS', played: 14, won: 5, drawn: 2, lost: 7, gf: 25, gc: 37, dg: -12, pts: 17 },
                              { name: 'DEP CATS FC', played: 14, won: 4, drawn: 4, lost: 6, gf: 18, gc: 30, dg: -12, pts: 16 },
                              { name: 'TLC', played: 11, won: 4, drawn: 1, lost: 6, gf: 22, gc: 35, dg: -13, pts: 13 },
                              { name: 'ATHLETICO FC', played: 14, won: 3, drawn: 2, lost: 9, gf: 12, gc: 24, dg: -12, pts: 11 },
                              { name: 'AYARZA', played: 14, won: 3, drawn: 1, lost: 10, gf: 20, gc: 42, dg: -22, pts: 10 },
                              { name: 'LOS AMIGOS', played: 11, won: 3, drawn: 0, lost: 8, gf: 19, gc: 26, dg: -7, pts: 9 },
                              { name: 'TUNAS FC', played: 9, won: 2, drawn: 2, lost: 5, gf: 12, gc: 24, dg: -12, pts: 8 },
                              { name: 'PACIFICO', played: 1, won: 1, drawn: 0, lost: 0, gf: 7, gc: 1, dg: 6, pts: 3 },
                              { name: 'BAD BOYS', played: 1, won: 1, drawn: 0, lost: 0, gf: 2, gc: 0, dg: 2, pts: 3 },
                              { name: 'THE DOG POUND', played: 2, won: 1, drawn: 0, lost: 1, gf: 7, gc: 8, dg: -1, pts: 3 },
                              { name: 'EL NARANJO', played: 3, won: 0, drawn: 2, lost: 1, gf: 5, gc: 6, dg: -1, pts: 2 },
                              { name: 'LA HABRA FC', played: 2, won: 0, drawn: 0, lost: 2, gf: 1, gc: 3, dg: -2, pts: 0 },
                              { name: 'LOS TEJONES', played: 2, won: 0, drawn: 0, lost: 2, gf: 2, gc: 9, dg: -7, pts: 0 },
                              { name: 'NEW CASTLE', played: 3, won: 0, drawn: 0, lost: 3, gf: 3, gc: 13, dg: -10, pts: 0 },
                            ];
    
                            if (!confirm(`Sincronizar tabla oficial J14? Esto aplicará los datos a los equipos de la división: ${DIVISIONS.find(d => d.id === selectedDivisionId)?.name}`)) return;
    
                            const toastId = toast.loading("Actualizando tabla oficial...");
                            let updated = 0;
                            let missing = [];
    
                            for (const s of statsToApply) {
                              const team = teams.find(t => t.divisionId === selectedDivisionId && t.name.toLowerCase().trim() === s.name.toLowerCase().trim());
                              if (team) {
                                await firebaseService.updateDocument('teams', team.id, {
                                  played: s.played,
                                  won: s.won,
                                  drawn: s.drawn,
                                  lost: s.lost,
                                  goalsFor: s.gf,
                                  goalsAgainst: s.gc,
                                  goalDifference: s.dg,
                                  points: s.pts
                                });
                                updated++;
                              } else {
                                missing.push(s.name);
                              }
                            }
    
                            if (missing.length > 0) {
                              toast.warning(`Actualizados ${updated} equipos. No encontrados: ${missing.join(', ')}`, { id: toastId, duration: 5000 });
                            } else {
                              toast.success("Tabla oficial sincronizada!", { id: toastId });
                            }
                          }}
                        >
                          🔧 Re-Sincronizar Tabla Oficial J14
                        </Button>
                        <Button 
                          variant="outline" 
                          className="border-slate-200 text-grayish hover:bg-slate-50 flex-1 h-12 font-bold"
                          onClick={() => {
                            if (confirm(`¿Reiniciar el conteo de goles para todos los jugadores? Esto pondrá todos los marcadores en 0.`)) {
                               players.forEach(p => firebaseService.updateDocument('players', p.id, {
                                 goalsCount: 0
                               }));
                               toast.success("Goles de jugadores reiniciados");
                            }
                          }}
                        >
                          Resetear Goleadores (0 goles)
                        </Button>
                      </div>
                      <p className="mt-4 text-[10px] text-grayish italic">
                        Nota: Estas acciones son irreversibles. Úsalas solo durante la fase de configuración o pruebas.
                      </p>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="fields">
                  <FieldManagement />
                </TabsContent>
              </Tabs>
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
