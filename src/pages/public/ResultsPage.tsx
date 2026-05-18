import { useState, useEffect, useMemo } from 'react';
import { firebaseService } from '../../lib/firebaseService';
import { Match, Team, DivisionId } from '../../types';
import { format, startOfWeek } from 'date-fns';
import { Star, ChevronLeft, ChevronRight, ChevronDown, Activity } from 'lucide-react';
import PublicFooter from '../../components/PublicFooter';
import { motion, AnimatePresence } from 'motion/react';
import { DivisionSelector } from '../../components/DivisionSelector';
import { DIVISIONS } from '../../constants';

export default function ResultsPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedDivisionId, setSelectedDivisionId] = useState<DivisionId>(DIVISIONS[0].id);

  useEffect(() => {
    const unsubTeams = firebaseService.subscribeToCollection('teams', (data) => {
      setTeams(data);
    });

    const unsubMatches = firebaseService.subscribeToCollection('matches', (data) => {
      setMatches(data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setLoading(false);
    });

    return () => {
      unsubTeams();
      unsubMatches();
    };
  }, []);

  const dMatches = useMemo(() => {
    return matches.filter(m => m.status === 'completed' && m.divisionId === selectedDivisionId);
  }, [matches, selectedDivisionId]);

  const matchDates = useMemo(() => {
    const dates = new Set<string>();
    dMatches.forEach(m => {
      // Group by the actual match date (YYYY-MM-DD)
      const d = m.date.split('T')[0];
      dates.add(d);
    });
    return Array.from(dates).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  }, [dMatches]);

  useEffect(() => {
    if (matchDates.length > 0) {
      if (!selectedDate || !matchDates.includes(selectedDate)) {
        setSelectedDate(matchDates[0]);
      }
    } else {
      setSelectedDate(null);
    }
  }, [matchDates, selectedDate]);

  const filteredMatches = dMatches.filter(m => {
    if (!selectedDate) return false;
    const matchDay = m.date.split('T')[0];
    return matchDay === selectedDate;
  });

  const getJornadaLabel = (dateStr: string) => {
    const matchOnDate = dMatches.find(m => m.date.split('T')[0] === dateStr);

    if (matchOnDate?.round) {
      return `Jornada ${matchOnDate.round}`;
    }

    const index = matchDates.indexOf(dateStr);
    if (index === -1) return '';
    const jornadaNum = matchDates.length - index;
    return `Jornada ${jornadaNum}`;
  };

  if (loading) return (
    <div className="min-h-screen bg-alabaster-grey flex items-center justify-center">
       <div className="font-bebas text-4xl text-prussian-blue animate-pulse tracking-widest uppercase">Cargando Resultados...</div>
    </div>
  );

  const formatDateDisplay = (dateStr: string) => {
    try {
      const match = dMatches.find(m => m.date.split('T')[0] === dateStr);
      if (match) {
        return format(new Date(match.date), "MMMM d, yyyy");
      }
      return dateStr;
    } catch (e) {
      return dateStr;
    }
  };

  const getWinnerInfo = (match: Match) => {
    if (match.homeScore === undefined || match.awayScore === undefined) return null;
    if (match.homeScore > match.awayScore) return 'home';
    if (match.awayScore > match.homeScore) return 'away';
    return 'tie';
  };

  const selectedDivision = DIVISIONS.find(d => d.id === selectedDivisionId);

  return (
    <div className="bg-alabaster-grey min-h-screen flex flex-col font-outfit text-ink-black selection:bg-prussian-blue selection:text-white transition-colors duration-500">
      {/* Immersive Header */}
      <section className="relative pt-20 pb-12 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-prussian-blue/5 via-transparent to-transparent opacity-50" />
        <div className="max-w-7xl mx-auto relative z-10 text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="font-bebas text-6xl md:text-8xl mb-2 tracking-tighter leading-none text-ink-black flex flex-col md:flex-row md:gap-4 items-center md:items-baseline justify-center md:justify-start">
              <span>RESULTADOS</span> <span className="text-prussian-blue">RECIENTES</span>
            </h1>
            <p className="text-ink-black/40 font-black uppercase tracking-[0.4em] text-xs md:text-sm">
              Temporada 2024 — {selectedDivision?.name} ({selectedDivision?.format})
            </p>
          </motion.div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 pb-24 relative z-10">
        <DivisionSelector 
          selectedDivisionId={selectedDivisionId} 
          onSelect={setSelectedDivisionId} 
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={selectedDivisionId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {/* JORNADA NAVIGATOR */}
            {matchDates.length > 0 && (
              <div className="bg-white border border-prussian-blue/5 rounded-[2rem] p-6 mb-16 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-prussian-blue/5 rounded-2xl flex items-center justify-center">
                    <Activity className="w-6 h-6 text-prussian-blue" />
                  </div>
                  <div>
                    <div className="text-[10px] font-black text-ink-black/40 uppercase tracking-widest">Seleccionar Fecha</div>
                    <div className="relative group">
                      <button 
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="flex items-center gap-3 font-bebas text-3xl text-ink-black hover:text-prussian-blue transition-colors"
                      >
                        {selectedDate ? `${getJornadaLabel(selectedDate)} — ${formatDateDisplay(selectedDate)}` : 'SELECCIONAR JORNADA'}
                        <ChevronDown className={`w-6 h-6 transition-transform duration-500 ${isDropdownOpen ? 'rotate-180 text-prussian-blue' : ''}`} />
                      </button>

                      <AnimatePresence>
                        {isDropdownOpen && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute top-full left-0 mt-4 bg-white border border-prussian-blue/10 rounded-2xl shadow-2xl z-50 w-72 overflow-hidden"
                          >
                            {matchDates.map((date) => (
                              <button
                                key={date}
                                onClick={() => {
                                  setSelectedDate(date);
                                  setIsDropdownOpen(false);
                                }}
                                className={`w-full text-left px-6 py-4 font-bebas text-xl tracking-wide transition-all border-b border-prussian-blue/5 last:border-0
                                  ${selectedDate === date 
                                    ? 'bg-prussian-blue text-white' 
                                    : 'text-ink-black/60 hover:bg-prussian-blue/5 hover:text-prussian-blue'
                                  }`}
                              >
                                {getJornadaLabel(date)} <span className="text-xs opacity-50 ml-2">— {formatDateDisplay(date)}</span>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-8">
                  <button 
                    onClick={() => {
                      const currentIndex = matchDates.indexOf(selectedDate || '');
                      if (currentIndex < matchDates.length - 1) setSelectedDate(matchDates[currentIndex + 1]);
                    }}
                    disabled={matchDates.indexOf(selectedDate || '') === matchDates.length - 1}
                    className="flex items-center gap-2 font-black uppercase text-[10px] tracking-widest text-ink-black/40 hover:text-prussian-blue disabled:opacity-10 transition-all group"
                  >
                    <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" /> Anterior
                  </button>
                  
                  <div className="hidden sm:flex gap-2">
                    {matchDates.map((date) => (
                      <button 
                        key={date}
                        onClick={() => setSelectedDate(date)}
                        className={`w-2 h-2 rounded-full transition-all duration-500 ${selectedDate === date ? 'bg-prussian-blue w-8' : 'bg-prussian-blue/10 hover:bg-prussian-blue/20'}`}
                      />
                    ))}
                  </div>

                  <button 
                    onClick={() => {
                      const currentIndex = matchDates.indexOf(selectedDate || '');
                      if (currentIndex > 0) setSelectedDate(matchDates[currentIndex - 1]);
                    }}
                    disabled={matchDates.indexOf(selectedDate || '') === 0}
                    className="flex items-center gap-2 font-black uppercase text-[10px] tracking-widest text-ink-black/40 hover:text-prussian-blue disabled:opacity-10 transition-all group"
                  >
                    Siguiente <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            )}

            {/* RESULTS GRID */}
            <div className="space-y-6">
              {filteredMatches.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {filteredMatches.map((match, i) => {
                    const homeTeam = teams.find(t => t.id === match.homeTeamId);
                    const awayTeam = teams.find(t => t.id === match.awayTeamId);
                    const winner = getWinnerInfo(match);
                    
                    return (
                      <motion.div 
                        key={match.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="bg-white border border-prussian-blue/5 rounded-[2rem] p-8 hover:shadow-xl transition-all group relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-prussian-blue/5 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex items-center justify-between gap-6 mb-8 relative z-10">
                          {/* Home Team */}
                          <div className="flex-1 flex flex-col items-center text-center">
                              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-bebas text-3xl mb-3 transition-all ${winner === 'home' ? 'bg-prussian-blue text-white scale-110 shadow-lg' : 'bg-prussian-blue/5 text-prussian-blue/30'}`}>
                                {(match.homeTeamNameOverride || homeTeam?.name)?.charAt(0) || 'H'}
                              </div>
                              <span className={`font-bebas text-2xl tracking-wide uppercase ${winner === 'home' ? 'text-ink-black font-black' : 'text-ink-black/40'}`}>
                                {match.homeTeamNameOverride || homeTeam?.name || '---'}
                              </span>
                          </div>

                          {/* Score */}
                          <div className="flex flex-col items-center gap-2">
                              <div className="text-[10px] font-black uppercase tracking-[0.3em] text-ink-black/20">Final</div>
                              <div className="flex items-center gap-4">
                                <div className={`font-bebas text-5xl md:text-6xl ${winner === 'home' ? 'text-prussian-blue' : 'text-ink-black/40'}`}>{match.homeScore}</div>
                                <div className="w-1 h-8 bg-prussian-blue/5" />
                                <div className={`font-bebas text-5xl md:text-6xl ${winner === 'away' ? 'text-prussian-blue' : 'text-ink-black/40'}`}>{match.awayScore}</div>
                              </div>
                              {match.location && (
                                <div className="text-[9px] font-bold text-ink-black/30 uppercase tracking-widest mt-1">
                                  {match.location}
                                </div>
                              )}
                          </div>

                          {/* Away Team */}
                          <div className="flex-1 flex flex-col items-center text-center">
                              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center font-bebas text-3xl mb-3 transition-all ${winner === 'away' ? 'bg-prussian-blue text-white scale-110 shadow-lg' : 'bg-prussian-blue/5 text-prussian-blue/30'}`}>
                                {(match.awayTeamNameOverride || awayTeam?.name)?.charAt(0) || 'A'}
                              </div>
                              <span className={`font-bebas text-2xl tracking-wide uppercase ${winner === 'away' ? 'text-ink-black font-black' : 'text-ink-black/40'}`}>
                                {match.awayTeamNameOverride || awayTeam?.name || '---'}
                              </span>
                          </div>
                        </div>

                        {(match.scorersSummary || match.note) && (
                          <div className="pt-6 border-t border-prussian-blue/5 space-y-3 relative z-10">
                            {match.scorersSummary && (
                              <div className="flex items-start gap-3">
                                <Star className="w-4 h-4 text-dusty-denim shrink-0 mt-0.5" />
                                <p className="text-[11px] font-black uppercase tracking-widest text-ink-black/40 leading-relaxed">
                                  {match.scorersSummary}
                                </p>
                              </div>
                            )}
                            {match.note && (
                              <div className="flex justify-center">
                                <span className="px-4 py-1 bg-prussian-blue/5 border border-prussian-blue/10 rounded-full text-[9px] font-black uppercase tracking-widest text-prussian-blue">
                                  {match.note}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-40 text-center flex flex-col items-center gap-6">
                  <Activity className="w-20 h-20 text-ink-black/10" />
                  <p className="text-ink-black/20 font-bebas text-3xl tracking-[0.2em] uppercase">No hay resultados registrados en esta división</p>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>
      <PublicFooter />
    </div>
  );
}

