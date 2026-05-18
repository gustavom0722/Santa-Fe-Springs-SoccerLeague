import { useState, useEffect } from 'react';
import { Team, UserProfile, Match } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Wand2, CalendarDays, MapPin, Users, Trash2, Plus, Clock, Edit2, AlertTriangle, HelpCircle, ChevronUp, ChevronDown, Save, Eraser } from 'lucide-react';
import { format, addDays, addMinutes, setHours, setMinutes } from 'date-fns';
import { toast } from 'sonner';
import { firebaseService } from '../lib/firebaseService';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Field } from '../types';

interface ScheduleGeneratorProps {
  teams: Team[];
  referees: UserProfile[];
  divisionId: string;
}

interface GeneratedMatch {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  homeTeamNameOverride?: string;
  awayTeamNameOverride?: string;
  date: string;
  location: string;
  fieldId?: string;
  refereeId: string;
  round: number;
}

export default function ScheduleGenerator({ teams, referees, divisionId }: ScheduleGeneratorProps) {
  const [startDate, setStartDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [startTime, setStartTime] = useState('08:00');
  const [matchDuration, setMatchDuration] = useState(60); // minutes
  const [interval, setInterval] = useState(15); // minutes between matches
  const [dbFields, setDbFields] = useState<Field[]>([]);
  const [generatedMatches, setGeneratedMatches] = useState<GeneratedMatch[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [roundsToGenerate, setRoundsToGenerate] = useState<number>(0);
  const [editingMatch, setEditingMatch] = useState<GeneratedMatch | null>(null);
  const [existingMatches, setExistingMatches] = useState<Match[]>([]);
  const [byes, setByes] = useState<{ round: number; teamId: string }[]>([]);

  useEffect(() => {
    const unsubMatches = firebaseService.subscribeToCollection('matches', (data) => {
      setExistingMatches(data.filter(m => m.divisionId === divisionId));
    });
    
    const unsubFields = firebaseService.subscribeToCollection('fields', (data) => {
      setDbFields(data);
    });

    const unsubDrafts = firebaseService.subscribeToCollection('draft_matches', (data) => {
      setGeneratedMatches(data.filter(m => m.divisionId === divisionId));
    });

    const unsubDraftByes = firebaseService.subscribeToCollection('draft_byes', (data) => {
      setByes(data.filter(m => m.divisionId === divisionId));
    });

    return () => {
      unsubMatches();
      unsubFields();
      unsubDrafts();
      unsubDraftByes();
    };
  }, [divisionId]);

  const clearDraft = async () => {
    if (!window.confirm("¿Seguro que quieres borrar todo el borrador generado?")) return;
    try {
      const deleteMatchPromises = generatedMatches.map(m => firebaseService.deleteDocument('draft_matches', m.id));
      const deleteByePromises = byes.map(b => firebaseService.deleteDocument('draft_byes', b.id || `bye-${divisionId}-${b.round}`));
      
      await Promise.all([...deleteMatchPromises, ...deleteByePromises]);
      
      setGeneratedMatches([]);
      setByes([]);
      toast.success("Borrador eliminado");
    } catch (e) {
      toast.error("Error al borrar el borrador");
    }
  };

  const generateSchedule = () => {
    if (teams.length < 2) {
      toast.error('Se necesitan al menos 2 equipos para generar un calendario.');
      return;
    }

    setIsGenerating(true);
    
    const roundsLimit = roundsToGenerate > 0 ? Math.min(roundsToGenerate, 30) : teams.length - 1;
    const matches: GeneratedMatch[] = [];
    const roundByes: { round: number; teamId: string }[] = [];
    let currentMatchTime = new Date(`${startDate}T${startTime}`);
    
    // Build a map of pairKey -> lastRoundPlayed
    // This allows us to pick the "oldest" match when repeats are forced
    const matchHistory = new Map<string, number>();
    existingMatches.forEach(m => {
      const pair = [m.homeTeamId, m.awayTeamId].sort().join('-');
      // Keep track of the latest round they played
      const currentLast = matchHistory.get(pair) || 0;
      matchHistory.set(pair, Math.max(currentLast, m.round || 0));
    });

    for (let round = 1; round <= roundsLimit; round++) {
      let available = [...teams];
      if (available.length % 2 !== 0) {
        available.push({ id: 'bye', name: 'DESCANSO' } as Team);
      }
      
      // Shuffle available teams for variety in generation
      available.sort(() => Math.random() - 0.5);

      while (available.length > 0) {
        const home = available.shift()!;
        
        let bestOpponentIndex = -1;
        let highestStaleness = -1; // rounds since last played

        // Search for the best possible opponent
        for (let i = 0; i < available.length; i++) {
          const away = available[i];
          const pairKey = [home.id, away.id].sort().join('-');
          
          // Case 1: Never played before (Perfect match)
          if (!matchHistory.has(pairKey)) {
            bestOpponentIndex = i;
            break; 
          }
          
          // Case 2: Already played, calculate staleness (Current Round - Last Played Round)
          const lastPlayed = matchHistory.get(pairKey)!;
          const staleness = round - lastPlayed;
          if (staleness > highestStaleness) {
            highestStaleness = staleness;
            bestOpponentIndex = i;
          }
        }

        if (bestOpponentIndex !== -1) {
          const away = available.splice(bestOpponentIndex, 1)[0];
          
          if (home.id === 'bye' || away.id === 'bye') {
            const byeTeam = home.id === 'bye' ? away : home;
            roundByes.push({ round, teamId: byeTeam.id });
          } else {
            const pairKey = [home.id, away.id].sort().join('-');
            matchHistory.set(pairKey, round); // Register this match so it's not repeated immediately in next round of this batch

            const fieldIndex = (matches.filter(m => m.round === round).length) % Math.max(1, dbFields.length);
            const selectedField = dbFields.length > 0 ? dbFields[fieldIndex] : null;

            matches.push({
              id: `draft-${Date.now()}-${matches.length}`,
              homeTeamId: home.id,
              awayTeamId: away.id,
              divisionId: divisionId as any,
              date: format(currentMatchTime, 'yyyy-MM-dd\'T\'HH:mm'),
              location: selectedField ? selectedField.name : `Campo #${fieldIndex + 1}`,
              fieldId: selectedField?.id,
              refereeId: referees.length > 0 ? referees[matches.length % referees.length].uid : '',
              round: round
            } as any);

            // Adjust time slots for fields
            const matchesInThisSlot = matches.filter(m => m.round === round && m.date === format(currentMatchTime, 'yyyy-MM-dd\'T\'HH:mm')).length;
            const fieldsCount = dbFields.length > 0 ? dbFields.length : 2;
            if (matchesInThisSlot >= fieldsCount) {
              currentMatchTime = addMinutes(currentMatchTime, matchDuration + interval);
              if (currentMatchTime.getHours() >= 23) {
                 currentMatchTime = addDays(setMinutes(setHours(currentMatchTime, parseInt(startTime.split(':')[0])), parseInt(startTime.split(':')[1])), 1);
              }
            }
          }
        }
      }
      
      // Advance exactly one week for the next round's start time
      currentMatchTime = addDays(new Date(`${startDate}T${startTime}`), round * 7);
    }

    setByes(roundByes);
    
    // Save to Firestore draft collection instead of just local state
    saveDraftToDb(matches, roundByes);
    
    setIsGenerating(false);
    
    // Final check for the summary toast
    const repeatCount = countRepeats(matches);
    if (repeatCount > 0) {
      toast.warning(`Calendario generado con ${repeatCount} enfrentamientos repetidos (revisa el historial).`);
    } else {
      toast.success(`${matches.length} partidos generados para ${roundsLimit} semanas.`);
    }
  };

  const countRepeats = (matchesList: GeneratedMatch[]) => {
    let repeats = 0;
    matchesList.forEach(m => {
      if (isRepeatMatch(m.homeTeamId, m.awayTeamId, matchesList.filter(prev => prev.id !== m.id))) {
        repeats++;
      }
    });
    return repeats / 2; // Each repeat is counted twice if we loop all
  };

  const isRepeatMatch = (team1Id: string, team2Id: string, currentBatch: GeneratedMatch[]) => {
    const pair = [team1Id, team2Id].sort();
    
    // Check history
    const historicalRepeat = existingMatches.some(prev => {
      const prevPair = [prev.homeTeamId, prev.awayTeamId].sort();
      return prevPair[0] === pair[0] && prevPair[1] === pair[1];
    });

    // Check current batch
    const batchRepeat = currentBatch.some(prev => {
      const prevPair = [prev.homeTeamId, prev.awayTeamId].sort();
      return prevPair[0] === pair[0] && prevPair[1] === pair[1];
    });

    return historicalRepeat || batchRepeat;
  };

  const saveDraftToDb = async (matches: any[], roundByes: any[]) => {
    setIsSavingDraft(true);
    try {
      const matchesWithMeta = matches.map(m => ({ ...m, divisionId }));
      const matchPromises = matchesWithMeta.map(m => firebaseService.createDocument('draft_matches', m.id, m));
      
      const byesWithMeta = roundByes.map(b => ({ ...b, divisionId, id: `bye-${divisionId}-${b.round}` }));
      const byePromises = byesWithMeta.map(b => firebaseService.createDocument('draft_byes', b.id, b));

      await Promise.all([...matchPromises, ...byePromises]);
      toast.success("Borrador guardado en la nube");
    } catch (e) {
      toast.error("Error al guardar el borrador en la nube");
    } finally {
      setIsSavingDraft(false);
    }
  };

  const updateMatch = async (id: string, updates: Partial<GeneratedMatch>) => {
    // Check if the team update causes a conflict within the same day
    const updatedMatch = { ...generatedMatches.find(m => m.id === id)!, ...updates };
    const dateStr = updatedMatch.date.split('T')[0];
    
    const conflictingMatch = generatedMatches.find(m => 
      m.id !== id && 
      m.date.split('T')[0] === dateStr && 
      (m.homeTeamId === updatedMatch.homeTeamId || 
       m.awayTeamId === updatedMatch.homeTeamId || 
       m.homeTeamId === updatedMatch.awayTeamId || 
       m.awayTeamId === updatedMatch.awayTeamId)
    );

    if (conflictingMatch && updatedMatch.homeTeamId !== 'bye' && updatedMatch.awayTeamId !== 'bye') {
      toast.error('Conflicto: Uno de los equipos ya tiene un partido programado para este día.');
    }

    try {
      await firebaseService.updateDocument('draft_matches', id, updates);
      setEditingMatch(null);
      toast.success('Borrador actualizado.');
    } catch (e) {
      toast.error("Error al actualizar el borrador");
    }
  };

  const getDayConflicts = () => {
    const conflicts: Record<string, string[]> = {}; // date -> [teamIds]
    const detected: {matchId: string, teamId: string}[] = [];

    generatedMatches.forEach(match => {
      const date = match.date.split('T')[0];
      if (!conflicts[date]) conflicts[date] = [];
      
      [match.homeTeamId, match.awayTeamId].forEach(tid => {
        if (tid === 'bye') return;
        if (conflicts[date].includes(tid)) {
          detected.push({ matchId: match.id, teamId: tid });
        } else {
          conflicts[date].push(tid);
        }
      });
    });

    return detected;
  };

  const dayConflicts = getDayConflicts();

  const saveMatches = async () => {
    if (dayConflicts.length > 0) {
      toast.error('No se puede guardar: Hay equipos con múltiples partidos el mismo día.');
      return;
    }

    try {
      const confirm = window.confirm(`¿Aprobar y guardar ${generatedMatches.length} partidos en el calendario oficial?`);
      if (!confirm) return;

      toast.loading('Guardando calendario oficial...');
      
      const savePromises = generatedMatches.map(match => {
        const payload: any = {
          homeTeamId: match.homeTeamId,
          awayTeamId: match.awayTeamId,
          divisionId: divisionId,
          date: match.date,
          location: match.location || '',
          refereeId: match.refereeId || '',
          status: 'upcoming',
          round: match.round || 0
        };

        if (match.homeTeamNameOverride) payload.homeTeamNameOverride = match.homeTeamNameOverride;
        if (match.awayTeamNameOverride) payload.awayTeamNameOverride = match.awayTeamNameOverride;
        if (match.fieldId) payload.fieldId = match.fieldId;

        return firebaseService.addDocument('matches', payload);
      });

      await Promise.all(savePromises);

      // Delete draft matches after saving
      const deletePromises = generatedMatches.map(m => firebaseService.deleteDocument('draft_matches', m.id));
      const deleteByePromises = byes.map(b => firebaseService.deleteDocument('draft_byes', b.id || `bye-${divisionId}-${b.round}`));
      await Promise.all([...deletePromises, ...deleteByePromises]);

      toast.dismiss();
      toast.success('¡Calendario aprobado y publicado!');
      setGeneratedMatches([]);
      setByes([]);
    } catch (error: any) {
      toast.dismiss();
      console.error('Error saving schedule:', error);
      
      let errorMessage = 'Error al guardar el calendario.';
      try {
        const parsedError = JSON.parse(error.message);
        if (parsedError.error.includes('permission-denied')) {
          errorMessage = 'Permiso denegado. Asegúrate de ser administrador.';
        } else {
          errorMessage = `Error: ${parsedError.error}`;
        }
      } catch (e) {
        errorMessage = error.message || 'Error de conexión o validación.';
      }

      toast.error(errorMessage);
    }
  };

  const removeGeneratedMatch = async (id: string) => {
    try {
      await firebaseService.deleteDocument('draft_matches', id);
      toast.success("Partido eliminado del borrador");
    } catch (e) {
      toast.error("Error al eliminar");
    }
  };

  const addExternalMatch = async (round: number) => {
    const byeInfo = byes.find(b => b.round === round);
    if (!byeInfo) return;

    const externalName = window.prompt("Ingrese el nombre del equipo externo:");
    if (!externalName) return;

    const externalId = `ext-${Date.now()}`;
    const baseMatchInRound = generatedMatches.find(m => m.round === round);
    const matchTime = baseMatchInRound ? baseMatchInRound.date : `${startDate}T${startTime}`;

    const newMatch: GeneratedMatch = {
      id: `draft-ext-${Date.now()}`,
      homeTeamId: byeInfo.teamId,
      awayTeamId: externalId,
      awayTeamNameOverride: externalName,
      divisionId: divisionId as any,
      date: matchTime,
      location: dbFields[0]?.name || 'Campo #1',
      fieldId: dbFields[0]?.id,
      refereeId: referees.length > 0 ? referees[0].uid : '',
      round: round
    } as any;

    try {
      await firebaseService.createDocument('draft_matches', newMatch.id, newMatch);
      setByes(byes.filter(b => b.round !== round));
      toast.success(`Partido externo agregado.`);
    } catch (e) {
      toast.error("Error al agregar partido externo");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <TooltipProvider>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-1 rounded-[24px] border-slate-200 shadow-xl overflow-hidden h-fit">
          <CardHeader className="bg-slate-50 border-b border-slate-100">
            <CardTitle className="text-xl font-serif text-prussian-blue flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-prussian-blue" /> Configuración
            </CardTitle>
            <CardDescription>Ajusta los parámetros para generar semanas</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label className="text-[12px] font-black uppercase text-ink-black/60 tracking-widest text-center block">Semanas a Generar (0 = Todas)</Label>
                  <div className="flex justify-center items-center gap-4 py-6 px-2 bg-slate-50/50 rounded-[24px] border border-dashed border-slate-200">
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => setRoundsToGenerate(Math.max(0, roundsToGenerate - 1))}
                      className="rounded-xl h-10 w-10 sm:h-14 sm:w-14 border-slate-300 border-2 text-xl sm:text-4xl font-black hover:bg-slate-100 shadow-sm transition-all active:scale-95 text-prussian-blue shrink-0"
                    >
                      -
                    </Button>
                    <div className="relative group flex flex-col items-center">
                      <select 
                        className="rounded-2xl bg-white border-2 border-slate-300 text-center font-black text-3xl sm:text-6xl h-16 sm:h-24 w-24 sm:w-36 shadow-xl focus:outline-none focus:border-prussian-blue appearance-none cursor-pointer hover:border-slate-400 transition-all hover:scale-105" 
                        value={roundsToGenerate} 
                        onChange={e => setRoundsToGenerate(parseInt(e.target.value) || 0)} 
                      >
                        {[...Array(31)].map((_, i) => (
                          <option key={i} value={i} className="text-xl">{i}</option>
                        ))}
                      </select>
                      <div className="absolute -bottom-1 translate-y-full left-0 right-0 text-center">
                         <span className="text-[9px] font-black uppercase text-slate-400 tracking-tighter">Semanas</span>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      onClick={() => setRoundsToGenerate(Math.min(30, roundsToGenerate + 1))}
                      className="rounded-xl h-10 w-10 sm:h-14 sm:w-14 border-slate-300 border-2 text-xl sm:text-4xl font-black hover:bg-slate-100 shadow-sm transition-all active:scale-95 text-prussian-blue shrink-0"
                    >
                      +
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-[12px] font-black uppercase text-ink-black/60 tracking-widest">Fecha de Inicio</Label>
                  <div className="relative">
                    <CalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-prussian-blue/40" />
                    <Input 
                      type="date" 
                      className="pl-12 h-12 text-base font-bold rounded-2xl bg-white border-2 border-slate-100 focus:border-prussian-blue transition-all shadow-sm" 
                      value={startDate} 
                      onChange={e => setStartDate(e.target.value)} 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-4">
                  <div className="space-y-3">
                    <Label className="text-[12px] font-black uppercase text-ink-black/60 tracking-widest">Hora Inicio</Label>
                    <div className="relative">
                      <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-prussian-blue/40 pointer-events-none z-10" />
                      <Input 
                        type="time" 
                        list="time-options"
                        className="pl-12 h-12 text-base font-bold rounded-2xl bg-white border-2 border-slate-100 focus:border-prussian-blue transition-all shadow-sm" 
                        value={startTime} 
                        onChange={e => setStartTime(e.target.value)} 
                      />
                      <datalist id="time-options">
                        {['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'].map(t => (
                          <option key={t} value={t} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[12px] font-black uppercase text-ink-black/60 tracking-widest">Duración (min)</Label>
                    <div className="relative">
                      <select 
                        className="w-full h-12 pl-4 pr-10 text-base font-bold rounded-2xl bg-white border-2 border-slate-100 focus:outline-none focus:border-prussian-blue appearance-none transition-all shadow-sm cursor-pointer"
                        value={matchDuration}
                        onChange={e => setMatchDuration(parseInt(e.target.value))}
                      >
                        {[30, 40, 45, 50, 60, 75, 90].map(m => (
                          <option key={m} value={m}>{m} min</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-prussian-blue/40 pointer-events-none" />
                    </div>
                  </div>
                </div>

              <div className="space-y-3">
                <Label className="text-[12px] font-black uppercase text-ink-black/60 tracking-widest">Campos Activos</Label>
                <div className="flex flex-wrap gap-2.5 mt-2">
                  {dbFields.length === 0 && <p className="text-sm text-grayish italic">Configura los campos en la pestaña "Sistema"</p>}
                  {dbFields.map(f => (
                    <Badge key={f.id} variant="secondary" className="bg-prussian-blue/5 text-prussian-blue border-prussian-blue/10 px-4 py-1.5 rounded-xl font-bold text-[13px] hover:bg-prussian-blue/10 transition-colors">
                      {f.name}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <Button 
              className="w-full rounded-2xl bg-prussian-blue hover:bg-ink-black text-white font-black h-12 shadow-lg shadow-prussian-blue/20 transition-all active:scale-[0.98]"
              onClick={generateSchedule}
              disabled={isGenerating}
            >
              {isGenerating ? 'Generando...' : 'Pre-generar Semanas'}
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 rounded-[24px] border-slate-200 shadow-xl overflow-hidden bg-white">
          <CardHeader className="bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-6">
            <div className="text-center sm:text-left w-full sm:w-auto">
              <CardTitle className="text-xl font-serif text-prussian-blue">Borrador de Calendario</CardTitle>
              <CardDescription>{generatedMatches.length} partidos pendientes de aprobación en borrador</CardDescription>
            </div>
            {generatedMatches.length > 0 && (
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                <Button onClick={clearDraft} variant="outline" className="rounded-full border-danger-red text-danger-red hover:bg-red-50 font-bold h-10 px-6 w-full sm:w-auto order-2 sm:order-1 text-xs md:text-sm">
                  <Eraser className="w-4 h-4 mr-2" /> Borrar Borrador
                </Button>
                <Button onClick={saveMatches} className="rounded-full bg-prussian-blue hover:bg-ink-black text-white font-black h-10 px-8 shadow-md w-full sm:w-auto order-1 sm:order-2 text-xs md:text-sm">
                   <Save className="w-4 h-4 mr-2" /> Publicar Oficialmente
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto no-scrollbar">
            <div className="h-[600px] min-w-[700px]">
              {generatedMatches.length === 0 && byes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-40 text-ink-black/20">
                  <Wand2 className="w-16 h-16 mb-4 opacity-20" />
                  <p className="font-serif italic text-lg">Configura las semanas y genera un borrador</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50 hover:bg-slate-50">
                      <TableHead className="text-[10px] font-black uppercase text-ink-black/40 pl-6">Semana/Fecha</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-ink-black/40">Partido</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-ink-black/40">Ubicación</TableHead>
                      <TableHead className="text-[10px] font-black uppercase text-ink-black/40">Árbitro</TableHead>
                      <TableHead className="text-right pr-6">Acciones</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {/* Render Byes as informational rows */}
                    {byes.map(bye => {
                       const team = teams.find(t => t.id === bye.teamId);
                       return (
                        <TableRow key={`bye-${bye.round}`} className="bg-amber-50/30 border-l-4 border-l-amber-400">
                          <TableCell className="pl-6 py-4">
                            <Badge className="bg-amber-100 text-amber-700 border-amber-200 uppercase text-[9px] font-black">Descanso (Semana {bye.round})</Badge>
                          </TableCell>
                          <TableCell colSpan={3} className="py-4">
                            <div className="flex items-center gap-3">
                              <span className="font-black text-amber-900 italic">{team?.name}</span>
                              <Badge variant="outline" className="text-[10px] border-amber-200 text-amber-600">SIN OPONENTE</Badge>
                              <Button variant="outline" size="sm" className="h-7 text-[10px] border-amber-200 text-amber-700 bg-white hover:bg-amber-50 font-black rounded-lg gap-1 uppercase" onClick={() => addExternalMatch(bye.round)}>
                                <Plus className="w-3 h-3" /> Emparejar Externo
                              </Button>
                            </div>
                          </TableCell>
                          <TableCell className="text-right pr-6" />
                        </TableRow>
                       );
                    })}

                    {generatedMatches
                      .sort((a, b) => a.round - b.round || new Date(a.date).getTime() - new Date(b.date).getTime())
                      .map((match) => {
                      const home = teams.find(t => t.id === match.homeTeamId);
                      const away = teams.find(t => t.id === match.awayTeamId);
                      const ref = referees.find(r => r.uid === match.refereeId);
                      const hasDayConflict = dayConflicts.some(c => c.matchId === match.id);
                      const isRepeat = isRepeatMatch(match.homeTeamId, match.awayTeamId, generatedMatches.filter(prev => prev.id !== match.id));
                      
                      return (
                        <TableRow key={match.id} className={`group transition-colors ${hasDayConflict ? 'bg-red-50/50' : 'hover:bg-slate-50/50'} ${isRepeat ? 'bg-amber-50/50' : ''}`}>
                          <TableCell className="pl-6 py-4">
                            <div className="flex flex-col">
                              <Badge variant="outline" className={`mb-1 text-[9px] font-black uppercase ${hasDayConflict ? 'bg-red-100 text-red-600 border-red-200' : isRepeat ? 'bg-amber-100 text-amber-600 border-amber-200' : 'bg-prussian-blue/5 text-prussian-blue border-prussian-blue/10'}`}>
                                {hasDayConflict ? '¡Conflicto de Equipo!' : isRepeat ? 'Enfrentamiento Repetido' : `Semana ${match.round}`}
                              </Badge>
                              <p className="text-[11px] font-black text-prussian-blue">{format(new Date(match.date), 'MMM d')}</p>
                              <p className="text-[12px] font-medium text-ink-black/40">{format(new Date(match.date), 'HH:mm')}</p>
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="flex items-center gap-2 font-black text-ink-black">
                              <span className={`truncate max-w-[100px] ${dayConflicts.some(c => c.matchId === match.id && c.teamId === match.homeTeamId) ? 'text-red-500 underline decoration-dotted' : ''}`}>
                                {home?.name || 'Invitado'}
                              </span>
                              <span className="text-slate-300 font-medium italic">vs</span>
                              <span className={`truncate max-w-[100px] ${dayConflicts.some(c => c.matchId === match.id && c.teamId === match.awayTeamId) ? 'text-red-500 underline decoration-dotted' : ''}`}>
                                {away?.name || (match.awayTeamId.startsWith('ext-') ? 'EQUIPO EXTERNO' : 'Invitado')}
                              </span>
                              {isRepeat && (
                                <Tooltip>
                                  <TooltipTrigger>
                                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-amber-500 text-white border-none font-bold text-xs p-3 rounded-xl shadow-xl">
                                    Estos equipos ya se han enfrentado en el pasado o en esta generación.
                                  </TooltipContent>
                                </Tooltip>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="flex items-center gap-1 text-[11px] font-bold text-ink-black/40 bg-slate-100 w-fit px-2 py-0.5 rounded">
                              <MapPin className="w-3 h-3" /> {match.location}
                            </div>
                          </TableCell>
                          <TableCell className="py-4">
                            <div className="flex items-center gap-1 text-[11px] font-bold text-prussian-blue">
                              {ref?.name || 'Por asignar'}
                            </div>
                          </TableCell>
                          <TableCell className="text-right pr-6">
                            <div className="flex justify-end gap-1">
                              <Dialog>
                                <DialogTrigger 
                                  render={
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-prussian-blue rounded-full" onClick={() => setEditingMatch(match)} />
                                  }
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Editar Partido Borrador</DialogTitle>
                                  </DialogHeader>
                                  {editingMatch && (
                                    <div className="space-y-4 py-4">
                                      <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                          <Label className="text-[10px] font-bold uppercase text-slate-400">Equipo Local</Label>
                                          <select 
                                            className="w-full h-10 px-3 py-2 rounded-md border border-input text-sm"
                                            value={editingMatch.homeTeamId}
                                            onChange={e => setEditingMatch({...editingMatch, homeTeamId: e.target.value})}
                                          >
                                            {teams.map(t => (
                                              <option key={t.id} value={t.id}>
                                                {t.name} {generatedMatches.some(m => m.id !== editingMatch.id && m.date.split('T')[0] === editingMatch.date.split('T')[0] && (m.homeTeamId === t.id || m.awayTeamId === t.id)) ? '(Ocupado hoy)' : ''}
                                              </option>
                                            ))}
                                          </select>
                                        </div>
                                        <div className="space-y-1">
                                          <Label className="text-[10px] font-bold uppercase text-slate-400">Equipo Visitante</Label>
                                          <select 
                                            className="w-full h-10 px-3 py-2 rounded-md border border-input text-sm"
                                            value={editingMatch.awayTeamId}
                                            onChange={e => setEditingMatch({...editingMatch, awayTeamId: e.target.value})}
                                          >
                                            {teams.map(t => (
                                              <option key={t.id} value={t.id}>
                                                {t.name} {generatedMatches.some(m => m.id !== editingMatch.id && m.date.split('T')[0] === editingMatch.date.split('T')[0] && (m.homeTeamId === t.id || m.awayTeamId === t.id)) ? '(Ocupado hoy)' : ''}
                                              </option>
                                            ))}
                                            <option value="ext-dummy">EQUIPO EXTERNO (Manual)</option>
                                          </select>
                                        </div>
                                      </div>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                          <Label className="text-[10px] font-bold uppercase text-slate-400">Fecha</Label>
                                          <Input 
                                            type="date" 
                                            value={editingMatch.date.split('T')[0]} 
                                            onChange={e => setEditingMatch({...editingMatch, date: `${e.target.value}T${editingMatch.date.split('T')[1]}`})} 
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <Label className="text-[10px] font-bold uppercase text-slate-400">Hora</Label>
                                          <Input 
                                            type="time" 
                                            value={editingMatch.date.split('T')[1]} 
                                            onChange={e => setEditingMatch({...editingMatch, date: `${editingMatch.date.split('T')[0]}T${e.target.value}`})} 
                                          />
                                        </div>
                                      </div>
                                        <div className="space-y-1">
                                          <Label className="text-[10px] font-bold uppercase text-slate-400">Ubicación</Label>
                                          <select 
                                            className="w-full h-10 px-3 py-2 rounded-md border border-input text-sm"
                                            value={editingMatch.fieldId || ''}
                                            onChange={e => {
                                              const f = dbFields.find(f => f.id === e.target.value);
                                              setEditingMatch({...editingMatch, fieldId: e.target.value, location: f?.name || ''});
                                            }}
                                          >
                                            <option value="">Seleccionar Campo</option>
                                            {dbFields.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                                          </select>
                                        </div>
                                      <div className="space-y-1">
                                        <Label className="text-[10px] font-bold uppercase text-slate-400">Árbitro</Label>
                                        <select 
                                          className="w-full h-10 px-3 py-2 rounded-md border border-input text-sm"
                                          value={editingMatch.refereeId}
                                          onChange={e => setEditingMatch({...editingMatch, refereeId: e.target.value})}
                                        >
                                          <option value="">Seleccionar Árbitro</option>
                                          {referees.map(r => <option key={r.uid} value={r.uid}>{r.name}</option>)}
                                        </select>
                                      </div>
                                      <Button 
                                        className={`w-full mt-4 ${dayConflicts.some(c => c.matchId === editingMatch.id) ? 'bg-red-500 hover:bg-red-600' : ''}`}
                                        onClick={() => updateMatch(editingMatch.id, editingMatch)}
                                      >
                                        {dayConflicts.some(c => c.matchId === editingMatch.id) ? 'Actualizar (Aviso: Conflicto Detectado)' : 'Guardar Cambios'}
                                      </Button>
                                    </div>
                                  )}
                                </DialogContent>
                              </Dialog>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-300 hover:text-red-500 rounded-full" onClick={() => removeGeneratedMatch(match.id)}>
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      </TooltipProvider>
    </div>
  );
}
