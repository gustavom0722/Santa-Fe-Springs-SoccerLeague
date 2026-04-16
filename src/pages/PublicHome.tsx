import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { firebaseService } from '../lib/firebaseService';
import { Team, Match, Player } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Trophy, Calendar, Star, MapPin } from 'lucide-react';
import { format } from 'date-fns';

export default function PublicHome() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'standings';
  
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubTeams = firebaseService.subscribeToCollection('teams', (data) => {
      setTeams(data.sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference));
    });

    const unsubMatches = firebaseService.subscribeToCollection('matches', (data) => {
      setMatches(data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
    });

    const unsubPlayers = firebaseService.subscribeToCollection('players', (data) => {
      setPlayers(data.sort((a, b) => b.goalsCount - a.goalsCount).slice(0, 15));
    });

    setLoading(false);

    return () => {
      unsubTeams();
      unsubMatches();
      unsubPlayers();
    };
  }, []);

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-blue"></div>
      </div>
    );
  }

  return (
    <div className="relative -mt-8 -mx-4 sm:-mx-6 lg:-mx-8 bg-white min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-primary-blue py-20 overflow-hidden">
        {/* Abstract Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(#C8102E_1.5px,transparent_1.5px)] [background-size:32px_32px]" />
        </div>

        <div className="container mx-auto px-4 relative z-10 text-center">
          <Badge className="bg-accent-blue text-white border-none px-4 py-1 mb-6 rounded-full font-bold uppercase tracking-widest">
            Santa Ana, CA
          </Badge>
          <h2 className="text-3xl md:text-5xl font-serif font-black text-white italic tracking-tighter uppercase mb-6 drop-shadow-lg">
            Bienvenidos a
          </h2>
          <h1 className="text-5xl md:text-8xl font-serif font-black text-white italic tracking-tighter uppercase mb-2 drop-shadow-xl">
            United Clubs
          </h1>
          <h2 className="text-4xl md:text-6xl font-serif font-bold text-white/90 italic tracking-tighter uppercase mb-8 drop-shadow-lg">
            Soccer League
          </h2>
          
          <div className="flex flex-col md:flex-row justify-center items-center gap-6 text-white/80 font-bold uppercase tracking-widest text-sm bg-black/20 backdrop-blur-sm p-4 rounded-xl inline-flex mx-auto border border-white/10">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-accent-blue" />
              <span>Santa Ana, CA</span>
            </div>
            <div className="w-1.5 h-1.5 rounded-full bg-accent-blue hidden md:block" />
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-accent-blue" />
              <span>Centennial Park</span>
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Tabs - Mobile Friendly View */}
      <div className="container mx-auto px-4 -mt-8">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="flex h-16 w-full items-center justify-center bg-white shadow-lg rounded-xl border border-slate-200 p-1 mb-12">
            <TabsTrigger value="standings" className="flex-1 h-full font-black uppercase tracking-widest text-[10px] md:text-xs data-[state=active]:bg-primary-blue data-[state=active]:text-white rounded-lg transition-all">
              Tabla
            </TabsTrigger>
            <TabsTrigger value="matches" className="flex-1 h-full font-black uppercase tracking-widest text-[10px] md:text-xs data-[state=active]:bg-primary-blue data-[state=active]:text-white rounded-lg transition-all">
              Horario
            </TabsTrigger>
            <TabsTrigger value="results" className="flex-1 h-full font-black uppercase tracking-widest text-[10px] md:text-xs data-[state=active]:bg-primary-blue data-[state=active]:text-white rounded-lg transition-all">
              Resultados
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex-1 h-full font-black uppercase tracking-widest text-[10px] md:text-xs data-[state=active]:bg-primary-blue data-[state=active]:text-white rounded-lg transition-all">
              Goleadores
            </TabsTrigger>
          </TabsList>

          <TabsContent value="standings" className="space-y-8 animate-in fade-in duration-500">
            {/* Top 8 Highlight (Like the reference site) */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 mb-8 shadow-inner">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-primary-blue font-black uppercase tracking-widest flex items-center gap-2 text-lg">
                  <Trophy className="w-6 h-6 text-accent-blue fill-accent-blue/20" />
                  Top 8 — Clasificados a Playoffs
                </h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-4">
                {teams.slice(0, 8).map((team, i) => (
                  <div key={team.id} className="bg-white border border-slate-200 p-4 rounded-xl text-center shadow-sm hover:border-accent-blue transition-colors group">
                    <span className="block text-xs font-black text-accent-blue mb-2 group-hover:scale-110 transition-transform">#{i + 1}</span>
                    <p className="text-[10px] font-black text-primary-blue uppercase truncate tracking-tighter leading-none">{team.name}</p>
                  </div>
                ))}
              </div>
            </div>

            <Card className="rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-primary-blue border-none">
                        <TableHead className="w-16 text-white text-[10px] uppercase font-black tracking-widest pl-6">Pos</TableHead>
                        <TableHead className="text-white text-[10px] uppercase font-black tracking-widest">Team</TableHead>
                        <TableHead className="text-center text-white text-[10px] uppercase font-black tracking-widest">JJ</TableHead>
                        <TableHead className="text-center text-white text-[10px] uppercase font-black tracking-widest">JG</TableHead>
                        <TableHead className="text-center text-white text-[10px] uppercase font-black tracking-widest">JE</TableHead>
                        <TableHead className="text-center text-white text-[10px] uppercase font-black tracking-widest">JP</TableHead>
                        <TableHead className="text-center text-white text-[10px] uppercase font-black tracking-widest">DG</TableHead>
                        <TableHead className="text-right text-white text-[10px] uppercase font-black tracking-widest pr-6">PTS</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {teams.map((team, index) => (
                        <TableRow key={team.id} className={`hover:bg-slate-50 transition-colors ${index < 8 ? 'bg-accent-blue/5' : ''}`}>
                          <TableCell className="font-black text-primary-blue pl-6">{index + 1}</TableCell>
                          <TableCell className="font-bold text-primary-blue uppercase text-sm pr-4">
                            <div className="flex items-center gap-3">
                              {index < 8 && <div className="w-2 h-2 rounded-full bg-accent-blue shadow-sm animate-pulse" />}
                              {team.name}
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-bold text-slate-500">{team.played}</TableCell>
                          <TableCell className="text-center font-bold text-slate-500">{team.won}</TableCell>
                          <TableCell className="text-center font-bold text-slate-500">{team.drawn}</TableCell>
                          <TableCell className="text-center font-bold text-slate-500">{team.lost}</TableCell>
                          <TableCell className="text-center font-bold text-slate-500">{team.goalDifference > 0 ? `+${team.goalDifference}` : team.goalDifference}</TableCell>
                          <TableCell className="text-right font-black text-primary-secondary pr-6 text-xl text-accent-blue">{team.points}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="matches" className="animate-in fade-in duration-500">
            <div className="grid gap-6 md:grid-cols-2 max-w-5xl mx-auto">
              {matches.filter(m => m.status === 'upcoming').map((match) => {
                const homeTeam = teams.find(t => t.id === match.homeTeamId);
                const awayTeam = teams.find(t => t.id === match.awayTeamId);
                
                return (
                  <div key={match.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group">
                    <div className="bg-slate-50 px-5 py-3 border-b border-slate-100 flex justify-between items-center">
                      <div className="flex items-center gap-2">
                         <Calendar className="w-3.5 h-3.5 text-accent-blue" />
                         <span className="text-[10px] font-black text-primary-blue uppercase tracking-widest">
                           {format(new Date(match.date), 'EEEE, MMM d • HH:mm')}
                         </span>
                      </div>
                      <Badge variant="outline" className="text-[9px] uppercase font-black tracking-widest border-accent-blue text-accent-blue">
                        PRÓXIMO
                      </Badge>
                    </div>
                    <div className="p-8">
                      <div className="flex items-center justify-between gap-6">
                        <div className="flex-1 text-center">
                          <p className="font-black text-primary-blue uppercase text-sm leading-tight">{homeTeam?.name || 'LOCAL'}</p>
                        </div>
                        
                        <div className="flex flex-col items-center gap-1">
                          <div className="flex items-center gap-4 px-6 py-2 bg-slate-100 rounded-full border border-slate-200">
                             <span className="text-xs font-black text-primary-blue/30 italic">VS</span>
                          </div>
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Centennial Park</span>
                        </div>

                        <div className="flex-1 text-center">
                          <p className="font-black text-primary-blue uppercase text-sm leading-tight">{awayTeam?.name || 'VISITANTE'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {matches.filter(m => m.status === 'upcoming').length === 0 && (
                <div className="col-span-full text-center py-20 text-slate-400 font-bold uppercase tracking-widest">
                  No hay partidos próximos programados
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="results" className="animate-in fade-in duration-500">
            <div className="grid gap-4 md:grid-cols-2 max-w-5xl mx-auto">
              {matches.filter(m => m.status === 'completed').map((match) => {
                const homeTeam = teams.find(t => t.id === match.homeTeamId);
                const awayTeam = teams.find(t => t.id === match.awayTeamId);
                
                return (
                  <div key={match.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all group">
                    <div className="bg-slate-50 px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        FINALIZADO • {format(new Date(match.date), 'MMM d, yyyy')}
                      </span>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                        <span className="text-[9px] font-black uppercase">Resultado</span>
                      </div>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 text-center">
                          <p className={`font-black uppercase text-xs ${match.homeScore! > match.awayScore! ? 'text-primary-blue' : 'text-slate-400 line-through'}`}>
                            {homeTeam?.name || 'Local'}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-4 px-5 py-2 bg-primary-blue rounded-xl shadow-lg border-b-2 border-accent-blue relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-8 h-8 bg-white/5 rotate-45 transform translate-x-4 -translate-y-4" />
                          <span className={`text-2xl font-black ${match.homeScore! > match.awayScore! ? 'text-white' : 'text-white/60'}`}>
                            {match.homeScore}
                          </span>
                          <span className="text-white/20 font-black text-xs">-</span>
                          <span className={`text-2xl font-black ${match.awayScore! > match.homeScore! ? 'text-white' : 'text-white/60'}`}>
                            {match.awayScore}
                          </span>
                        </div>

                        <div className="flex-1 text-center">
                          <p className={`font-black uppercase text-xs ${match.awayScore! > match.homeScore! ? 'text-primary-blue' : 'text-slate-400 line-through'}`}>
                            {awayTeam?.name || 'Visitante'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="stats" className="animate-in fade-in duration-500">
            <Card className="rounded-xl border border-slate-200 shadow-sm overflow-hidden max-w-2xl mx-auto">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-primary-blue border-none">
                      <TableHead className="w-16 text-white text-[10px] uppercase font-black tracking-widest pl-6">#</TableHead>
                      <TableHead className="text-white text-[10px] uppercase font-black tracking-widest">Jugador</TableHead>
                      <TableHead className="text-white text-[10px] uppercase font-black tracking-widest">Equipo</TableHead>
                      <TableHead className="text-right text-white text-[10px] uppercase font-black tracking-widest pr-6">Goles</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {players.map((player, index) => {
                      const team = teams.find(t => t.id === player.teamId);
                      return (
                        <TableRow key={player.id} className="hover:bg-slate-50 transition-colors">
                          <TableCell className="font-black text-primary-blue pl-6">{index + 1}</TableCell>
                          <TableCell className="font-bold text-primary-blue uppercase text-sm">
                            <div className="flex items-center gap-2">
                              {index === 0 && <Trophy className="w-3 h-3 text-yellow-500 fill-yellow-500" />}
                              {player.name}
                            </div>
                          </TableCell>
                          <TableCell className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">{team?.name || 'Unknown'}</TableCell>
                          <TableCell className="text-right font-black text-accent-blue pr-6 text-xl">{player.goalsCount}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Footer (Reference site look) */}
      <footer className="mt-20 py-12 bg-primary-blue text-white text-center border-t-4 border-accent-blue">
        <div className="container mx-auto px-4">
          <h2 className="font-serif font-black text-2xl italic tracking-tighter uppercase mb-2">United Clubs Soccer League</h2>
          <p className="text-white/60 font-bold uppercase tracking-widest text-[10px] mb-8">Santa Ana, CA — Centennial Park</p>
          <div className="flex justify-center gap-8 mb-8">
             <Link to="/?tab=standings" className="text-xs font-bold uppercase hover:text-accent-blue transition-colors">Tabla</Link>
             <Link to="/?tab=matches" className="text-xs font-bold uppercase hover:text-accent-blue transition-colors">Horario</Link>
             <Link to="/?tab=stats" className="text-xs font-bold uppercase hover:text-accent-blue transition-colors">Resultados</Link>
          </div>
          <div className="pt-8 border-t border-white/10 text-white/40 text-[9px] uppercase font-bold tracking-[0.3em]">
            © United Clubs Soccer League — Todos los derechos reservados
          </div>
        </div>
      </footer>
    </div>
  );
}
