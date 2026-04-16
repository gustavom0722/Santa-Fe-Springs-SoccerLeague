import { useState } from 'react';
import { firebaseService } from '../lib/firebaseService';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';

export default function SeedData() {
  const [loading, setLoading] = useState(false);

  const seedLeague = async () => {
    setLoading(true);
    try {
      // 1. Create Teams (16 teams to fill out the table)
      const teamNames = [
        "United FC", "Club America SA", "Deportivo Santa Ana", "Centennial Kings",
        "Legacy Legends", "Red Hawks", "Golden Eagles", "Blue Storm",
        "Team A", "Team B", "Team C", "Team D",
        "Team E", "Team F", "Team G", "Team H"
      ];
      
      const teams = teamNames.map((name, index) => {
        const played = 12;
        const won = Math.floor(Math.random() * 9);
        const drawn = Math.floor(Math.random() * 4);
        const lost = played - won - drawn;
        const goalsFor = Math.floor(Math.random() * 30) + 15;
        const goalsAgainst = Math.floor(Math.random() * 20) + 10;
        
        return {
          id: `team${index + 1}`,
          name: name,
          played,
          won,
          drawn,
          lost,
          goalsFor,
          goalsAgainst,
          goalDifference: goalsFor - goalsAgainst,
          points: (won * 3) + drawn
        };
      });

      for (const team of teams) {
        await firebaseService.createDocument('teams', team.id, team);
      }

      // 2. Create Players (more players for a realistic list)
      const players = [];
      const firstNames = ["Juan", "Carlos", "Luis", "Jose", "Pedro", "Miguel", "Angel", "Javier", "David", "Sergio"];
      const lastNames = ["Garcia", "Martinez", "Lopez", "Hernandez", "Gonzalez", "Rodriguez", "Perez", "Sanchez"];
      
      for (let i = 0; i < 30; i++) {
        const teamIdx = Math.floor(Math.random() * teams.length);
        players.push({
          id: `p${i + 1}`,
          name: `${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
          teamId: teams[teamIdx].id,
          goalsCount: Math.floor(Math.random() * 15)
        });
      }

      for (const player of players) {
        await firebaseService.createDocument('players', player.id, player);
      }

      // 3. Create Matches (mixture of upcoming and completed)
      const matches = [];
      
      for (let i = 0; i < 12; i++) {
        const homeIdx = Math.floor(Math.random() * teams.length);
        let awayIdx = Math.floor(Math.random() * teams.length);
        while (awayIdx === homeIdx) awayIdx = Math.floor(Math.random() * teams.length);
        
        const isUpcoming = i >= 6;
        const status = isUpcoming ? 'upcoming' as const : 'completed' as const;
        
        matches.push({
          id: `m${i + 1}`,
          homeTeamId: teams[homeIdx].id,
          awayTeamId: teams[awayIdx].id,
          date: new Date(Date.now() + (i * 86400000) - (5 * 86400000)).toISOString(),
          status: status,
          homeScore: !isUpcoming ? Math.floor(Math.random() * 4) : 0,
          awayScore: !isUpcoming ? Math.floor(Math.random() * 4) : 0,
        });
      }

      for (const match of matches) {
        await firebaseService.createDocument('matches', match.id, match);
      }

      toast.success('League seeded successfully with 16 teams and realistic data!');
    } catch (error: any) {
      toast.error('Seeding failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-slate-200 bg-slate-50 rounded-[24px] shadow-sm">
      <CardHeader>
        <CardTitle className="text-primary-blue font-serif">Seed MVP Data</CardTitle>
        <CardDescription className="text-grayish">
          Populate the league with sample teams, players, and matches for testing.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={seedLeague} disabled={loading} variant="outline" className="border-slate-300 text-primary-blue hover:bg-slate-100 rounded-xl font-bold">
          {loading ? 'Seeding...' : 'Seed Initial Data'}
        </Button>
      </CardContent>
    </Card>
  );
}
