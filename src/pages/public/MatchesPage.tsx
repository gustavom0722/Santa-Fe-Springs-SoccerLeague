import React, { useState, useEffect } from 'react';
import { firebaseService } from '../../lib/firebaseService';
import { Match, Team, DivisionId } from '../../types';
import { format } from 'date-fns';
import { MapPin, Calendar, Clock } from 'lucide-react';
import PublicFooter from '../../components/PublicFooter';
import { motion, AnimatePresence } from 'motion/react';
import { DivisionSelector } from '../../components/DivisionSelector';
import { DIVISIONS } from '../../constants';

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDivisionId, setSelectedDivisionId] = useState<DivisionId>(DIVISIONS[0].id);
  const [accessCode, setAccessCode] = useState('');
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const unsubTeams = firebaseService.subscribeToCollection('teams', (data) => {
      setTeams(data);
    });

    const unsubMatches = firebaseService.subscribeToCollection('matches', (data) => {
      setMatches(data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
      setLoading(false);
    });

    return () => {
      unsubTeams();
      unsubMatches();
    };
  }, []);

  const handleAccessCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (accessCode === '1994') {
      setIsAuthorized(true);
    } else {
      alert('Código incorrecto');
      setAccessCode('');
    }
  };

  const safeFormat = (dateStr: any, formatStr: string) => {
    try {
      if (!dateStr) return '---';
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return 'Invalid Date';
      return format(date, formatStr);
    } catch (e) {
      return '---';
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-alabaster-grey flex items-center justify-center">
       <div className="font-bebas text-4xl text-prussian-blue animate-pulse tracking-widest uppercase">Cargando Horarios...</div>
    </div>
  );

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-alabaster-grey flex items-center justify-center font-outfit p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border-2 border-prussian-blue/10 rounded-[2.5rem] p-10 md:p-16 max-w-md w-full shadow-2xl text-center space-y-8"
        >
          <div className="w-20 h-20 bg-prussian-blue/5 rounded-3xl flex items-center justify-center mx-auto mb-2">
            <Calendar className="w-10 h-10 text-prussian-blue" />
          </div>
          <div className="space-y-4">
            <h1 className="font-bebas text-5xl text-ink-black tracking-tight leading-none uppercase">ACCESO PROTEGIDO</h1>
            <p className="text-ink-black/40 text-sm font-bold uppercase tracking-widest leading-relaxed">
              Ingresa el código para ver los <br />
              <span className="text-prussian-blue">HORARIOS DE LA LIGA</span>
            </p>
          </div>
          <form onSubmit={handleAccessCodeSubmit} className="space-y-4">
            <input 
              type="password" 
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              placeholder="••••"
              className="w-full h-16 bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 text-center text-3xl font-black tracking-[0.5em] focus:border-prussian-blue focus:ring-0 transition-all outline-none"
              autoFocus
            />
            <button 
              type="submit"
              className="w-full h-16 bg-prussian-blue text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-ink-black transition-all shadow-lg active:scale-95"
            >
              ACCEDER AHORA
            </button>
          </form>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-ink-black/20">
            SANTA ANA, CALIFORNIA — 2024
          </p>
        </motion.div>
      </div>
    );
  }

  const selectedDivision = DIVISIONS.find(d => d.id === selectedDivisionId);
  const filteredMatches = matches.filter(m => m.status === 'upcoming' && m.divisionId === selectedDivisionId);
  const distinctDates = Array.from(new Set(filteredMatches.map(m => safeFormat(m.date, 'yyyy-MM-dd'))));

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
              <span>HORARIO DE</span> <span className="text-prussian-blue">ENCUENTROS</span>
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
          {distinctDates.length > 0 ? (
            <motion.div 
              key={selectedDivisionId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-24"
            >
              {distinctDates.map((dateKey, dateIdx) => {
                const dateMatches = filteredMatches.filter(m => safeFormat(m.date, 'yyyy-MM-dd') === dateKey);
                const displayDate = safeFormat(dateMatches[0].date, 'EEEE dd-MM-yyyy');

                return (
                  <div key={dateKey}>
                    <div className="flex items-center gap-6 mb-12">
                      <div className="h-[2px] flex-1 bg-prussian-blue/5" />
                      <h2 className="font-bebas text-3xl md:text-5xl tracking-widest text-ink-black uppercase whitespace-nowrap px-4 border-l-4 border-prussian-blue">
                        {displayDate}
                      </h2>
                      <div className="h-[2px] flex-1 bg-prussian-blue/5" />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {dateMatches.map((match) => {
                        const homeTeam = teams.find(t => t.id === match.homeTeamId);
                        const awayTeam = teams.find(t => t.id === match.awayTeamId);
                        return (
                          <div key={match.id} className="group bg-white border border-prussian-blue/5 rounded-3xl p-8 hover:bg-prussian-blue/5 transition-all shadow-xl relative overflow-hidden">
                            <div className="relative z-10">
                              <div className="flex items-center justify-between mb-8 pb-4 border-b border-prussian-blue/5">
                                <div className="flex items-center gap-2 text-ink-black/40 text-[10px] font-black uppercase tracking-widest">
                                  <Clock className="w-3 h-3 text-prussian-blue" />
                                  {safeFormat(match.date, 'h:mm a')}
                                </div>
                                <div className="flex items-center gap-2 text-ink-black/40 text-[10px] font-black uppercase tracking-widest">
                                  <MapPin className="w-3 h-3 text-dusk-blue" />
                                  {match.location || 'Centennial Park'}
                                </div>
                              </div>
                              
                              <div className="flex items-center justify-between gap-4 py-4">
                                <div className="flex-1 flex flex-col items-center text-center">
                                  <div className="w-16 h-16 bg-prussian-blue/5 rounded-2xl flex items-center justify-center font-bebas text-3xl text-prussian-blue mb-3 group-hover:bg-prussian-blue group-hover:text-white transition-all shadow-sm">
                                    {(match.homeTeamNameOverride || homeTeam?.name)?.charAt(0) || 'H'}
                                  </div>
                                  <span className="font-bebas text-xl md:text-2xl tracking-wide group-hover:text-prussian-blue transition-colors text-ink-black uppercase">
                                    {match.homeTeamNameOverride || homeTeam?.name || '---'}
                                  </span>
                                </div>
                                
                                <div className="flex flex-col items-center">
                                  <div className="font-bebas text-sm text-prussian-blue/40 mb-1">VS</div>
                                  <div className="w-px h-12 bg-prussian-blue/10" />
                                </div>
                                
                                <div className="flex-1 flex flex-col items-center text-center">
                                  <div className="w-16 h-16 bg-prussian-blue/5 rounded-2xl flex items-center justify-center font-bebas text-3xl text-prussian-blue mb-3 group-hover:bg-prussian-blue group-hover:text-white transition-all shadow-sm">
                                    {(match.awayTeamNameOverride || awayTeam?.name)?.charAt(0) || 'A'}
                                  </div>
                                  <span className="font-bebas text-xl md:text-2xl tracking-wide group-hover:text-prussian-blue transition-colors text-ink-black uppercase">
                                    {match.awayTeamNameOverride || awayTeam?.name || '---'}
                                  </span>
                                </div>
                              </div>

                              {match.note && (
                                <div className="mt-8 pt-4 border-t border-prussian-blue/5 text-center">
                                  <span className="inline-block py-1 px-4 bg-prussian-blue/5 text-prussian-blue border border-prussian-blue/10 font-black text-[10px] uppercase tracking-widest rounded-full">
                                    {match.note}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div 
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-40 text-center flex flex-col items-center gap-6"
            >
              <Calendar className="w-20 h-20 text-ink-black/10" />
              <p className="text-ink-black/20 font-bebas text-3xl tracking-[0.2em] uppercase">No hay encuentros programados en esta división</p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <PublicFooter />
    </div>
  );
}

