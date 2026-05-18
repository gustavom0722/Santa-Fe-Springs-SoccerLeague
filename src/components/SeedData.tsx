import { useState } from 'react';
import { firebaseService } from '../lib/firebaseService';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { toast } from 'sonner';

export default function SeedData() {
  const [loading, setLoading] = useState(false);

  const leagueData = [
    {
      divisionId: 'miercoles-mayor',
      teams: [
        { name: "América", scorers: ["Henry Martín", "Álvaro Fidalgo"] },
        { name: "Chivas", scorers: ["Chicharito", "Roberto Alvarado"] },
        { name: "Cruz Azul", scorers: ["Uriel Antuna", "Ángel Sepúlveda"] },
        { name: "Pumas", scorers: ["César Huerta", "Guillermo Martínez"] },
        { name: "Tigres", scorers: ["André-Pierre Gignac", "Juan Brunetta"] },
        { name: "Monterrey", scorers: ["Sergio Canales", "Brandon Vazquez"] },
        { name: "Pachuca", scorers: ["Salomón Rondón", "Oussama Idrissi"] },
        { name: "Toluca", scorers: ["Alexis Vega", "Tiago Volpi"] },
        { name: "Atlas", scorers: ["Eduardo Aguirre", "Jeremy Márquez"] },
        { name: "León", scorers: ["Federico Viñas", "Ángel Mena"] },
        { name: "Santos Laguna", scorers: ["Harold Preciado", "Jordan Carrillo"] },
        { name: "Tijuana", scorers: ["Carlos González", "Efraín Álvarez"] }
      ]
    },
    {
      divisionId: 'miercoles-primera',
      teams: [
        { name: "Man City", scorers: ["Erling Haaland", "Phil Foden"] },
        { name: "Arsenal", scorers: ["Bukayo Saka", "Kai Havertz"] },
        { name: "Liverpool", scorers: ["Mohamed Salah", "Darwin Núñez"] },
        { name: "Aston Villa", scorers: ["Ollie Watkins", "Leon Bailey"] },
        { name: "Tottenham", scorers: ["Heung-min Son", "Richarlison"] },
        { name: "Man United", scorers: ["Bruno Fernandes", "Rasmus Højlund"] },
        { name: "Newcastle", scorers: ["Alexander Isak", "Anthony Gordon"] },
        { name: "Chelsea", scorers: ["Cole Palmer", "Nicolas Jackson"] },
        { name: "West Ham", scorers: ["Jarrod Bowen", "Mohammed Kudus"] },
        { name: "Brighton", scorers: ["Joao Pedro", "Pascal Groß"] },
        { name: "Wolves", scorers: ["Matheus Cunha", "Hwang Hee-chan"] },
        { name: "Fulham", scorers: ["Rodrigo Muniz", "Bobby De Cordova-Reid"] }
      ]
    },
    {
      divisionId: 'viernes-7v7',
      teams: [
        { name: "Real Madrid", scorers: ["Jude Bellingham", "Vinícius Júnior"] },
        { name: "Barcelona", scorers: ["Robert Lewandowski", "Lamine Yamal"] },
        { name: "Atletico Madrid", scorers: ["Antoine Griezmann", "Alvaro Morata"] },
        { name: "Athletic Bilbao", scorers: ["Gorka Guruzeta", "Inaki Williams"] },
        { name: "Real Sociedad", scorers: ["Mikel Oyarzabal", "Takefusa Kubo"] },
        { name: "Betis", scorers: ["Willian José", "Ayoze Pérez"] },
        { name: "Villarreal", scorers: ["Alexander Sørloth", "Gerard Moreno"] },
        { name: "Valencia", scorers: ["Hugo Duro", "Pepelu"] },
        { name: "Getafe", scorers: ["Borja Mayoral", "Mason Greenwood"] },
        { name: "Osasuna", scorers: ["Ante Budimir", "Moisés Gómez"] },
        { name: "Sevilla", scorers: ["Youssef En-Nesyri", "Lucas Ocampos"] },
        { name: "Mallorca", scorers: ["Vedat Muriqi", "Abdon Prats"] }
      ]
    },
    {
      divisionId: 'domingo-11v11',
      teams: [
        { name: "Inter Miami", scorers: ["Lionel Messi", "Luis Suárez"] },
        { name: "Columbus Crew", scorers: ["Cucho Hernández", "Diego Rossi"] },
        { name: "LAFC", scorers: ["Denis Bouanga", "Mateusz Bogusz"] },
        { name: "FC Cincinnati", scorers: ["Luciano Acosta", "Luca Orellano"] },
        { name: "Philadelphia Union", scorers: ["Daniel Gazdag", "Julián Carranza"] },
        { name: "Seattle Sounders", scorers: ["Raúl Ruidíaz", "Jordan Morris"] },
        { name: "St. Louis City", scorers: ["Joao Klauss", "Njabulo Blom"] },
        { name: "Houston Dynamo", scorers: ["Sebastian Ferreira", "Amine Bassi"] },
        { name: "Orlando City", scorers: ["Facundo Torres", "Duncan McGuire"] },
        { name: "Vancouver Whitecaps", scorers: ["Brian White", "Ryan Gauld"] },
        { name: "FC Dallas", scorers: ["Petar Musa", "Jesus Ferreira"] },
        { name: "Atlanta United", scorers: ["Thiago Almada", "Giorgos Giakoumakis"] }
      ]
    }
  ];

  const miercolesPrimeraTeams = [
    { name: "LOBOS", played: 14, won: 12, drawn: 1, lost: 1, goalsFor: 35, goalsAgainst: 9, points: 37, goalDifference: 26 },
    { name: "DEP GUERRERO", played: 14, won: 11, drawn: 1, lost: 2, goalsFor: 53, goalsAgainst: 13, points: 34, goalDifference: 40 },
    { name: "JAGUARES", played: 14, won: 10, drawn: 2, lost: 2, goalsFor: 37, goalsAgainst: 13, points: 32, goalDifference: 24 },
    { name: "FC MESA", played: 14, won: 9, drawn: 2, lost: 3, goalsFor: 33, goalsAgainst: 17, points: 29, goalDifference: 16 },
    { name: "LOS COCHOS", played: 14, won: 9, drawn: 2, lost: 3, goalsFor: 40, goalsAgainst: 22, points: 29, goalDifference: 18 },
    { name: "ALEBRIJES", played: 14, won: 9, drawn: 1, lost: 4, goalsFor: 50, goalsAgainst: 22, points: 28, goalDifference: 28 },
    { name: "ORIZABA", played: 14, won: 9, drawn: 0, lost: 5, goalsFor: 43, goalsAgainst: 26, points: 27, goalDifference: 17 },
    { name: "NUTMEG CITY", played: 14, won: 8, drawn: 2, lost: 4, goalsFor: 34, goalsAgainst: 12, points: 26, goalDifference: 22 },
    { name: "SDT FC", played: 10, won: 5, drawn: 1, lost: 4, goalsFor: 16, goalsAgainst: 14, points: 19, goalDifference: 2 },
    { name: "BARCA", played: 13, won: 6, drawn: 0, lost: 7, goalsFor: 27, goalsAgainst: 25, points: 18, goalDifference: 2 },
    { name: "CANABICOS", played: 14, won: 5, drawn: 3, lost: 6, goalsFor: 22, goalsAgainst: 32, points: 18, goalDifference: -10 },
    { name: "TZICATLAN", played: 13, won: 5, drawn: 2, lost: 6, goalsFor: 28, goalsAgainst: 27, points: 17, goalDifference: 1 },
    { name: "MICTLAN", played: 14, won: 5, drawn: 2, lost: 7, goalsFor: 20, goalsAgainst: 28, points: 17, goalDifference: -8 },
    { name: "LOS VAGOS", played: 14, won: 5, drawn: 2, lost: 7, goalsFor: 25, goalsAgainst: 37, points: 17, goalDifference: -12 },
    { name: "HONG KONG SC", played: 10, won: 5, drawn: 2, lost: 3, goalsFor: 14, goalsAgainst: 16, points: 17, goalDifference: -2 },
    { name: "DEP CATS FC", played: 14, won: 4, drawn: 4, lost: 6, goalsFor: 18, goalsAgainst: 30, points: 16, goalDifference: -12 },
    { name: "TLC", played: 11, won: 4, drawn: 1, lost: 6, goalsFor: 22, goalsAgainst: 35, points: 13, goalDifference: -13 },
    { name: "ATHLETICO FC", played: 14, won: 3, drawn: 2, lost: 9, goalsFor: 12, goalsAgainst: 24, points: 11, goalDifference: -12 },
    { name: "AYARZA", played: 14, won: 3, drawn: 1, lost: 10, goalsFor: 20, goalsAgainst: 42, points: 10, goalDifference: -22 },
    { name: "LOS AMIGOS", played: 11, won: 3, drawn: 0, lost: 8, goalsFor: 19, goalsAgainst: 26, points: 9, goalDifference: -7 },
    { name: "TUNAS FC", played: 9, won: 2, drawn: 2, lost: 5, goalsFor: 12, goalsAgainst: 24, points: 8, goalDifference: -12 },
    { name: "PACIFICO", played: 1, won: 1, drawn: 0, lost: 0, goalsFor: 7, goalsAgainst: 1, points: 3, goalDifference: 6 },
    { name: "THE DOG POUND", played: 2, won: 1, drawn: 0, lost: 1, goalsFor: 7, goalsAgainst: 8, points: 3, goalDifference: -1 },
    { name: "BAD BOYS", played: 1, won: 1, drawn: 0, lost: 0, goalsFor: 2, goalsAgainst: 0, points: 3, goalDifference: 2 },
    { name: "EL NARANJO", played: 3, won: 0, drawn: 2, lost: 1, goalsFor: 5, goalsAgainst: 6, points: 2, goalDifference: -1 },
    { name: "LA HABRA FC", played: 2, won: 0, drawn: 0, lost: 2, goalsFor: 1, goalsAgainst: 3, points: 0, goalDifference: -2 },
    { name: "NEW CASTLE", played: 3, won: 0, drawn: 0, lost: 3, goalsFor: 3, goalsAgainst: 13, points: 0, goalDifference: -10 },
    { name: "LOS TEJONES", played: 2, won: 0, drawn: 0, lost: 2, goalsFor: 2, goalsAgainst: 9, points: 0, goalDifference: -7 }
  ];

  const resetMiercolesPrimera = async () => {
    setLoading(true);
    const divisionId = 'miercoles-primera';
    try {
      // 1. Delete existing teams for this division
      const teams = await firebaseService.getCollection('teams') as any[];
      const divisionTeams = teams.filter(t => t.divisionId === divisionId);
      for (const team of divisionTeams) {
        await firebaseService.deleteDocument('teams', team.id);
      }

      // 2. Clear players for this division
      const players = await firebaseService.getCollection('players') as any[];
      const divisionPlayers = players.filter(p => p.divisionId === divisionId);
      for (const player of divisionPlayers) {
        await firebaseService.deleteDocument('players', player.id);
      }

      // 3. Clear matches for this division
      const matches = await firebaseService.getCollection('matches') as any[];
      const divisionMatches = matches.filter(m => m.divisionId === divisionId);
      for (const match of divisionMatches) {
        await firebaseService.deleteDocument('matches', match.id);
      }

      // 4. Create new teams
      for (let i = 0; i < miercolesPrimeraTeams.length; i++) {
        const teamData = miercolesPrimeraTeams[i];
        const teamId = `mp-${teamData.name.toLowerCase().replace(/\s+/g, '-')}`;
        await firebaseService.createDocument('teams', teamId, {
          id: teamId,
          name: teamData.name,
          divisionId: divisionId,
          played: teamData.played,
          won: teamData.won,
          drawn: teamData.drawn,
          lost: teamData.lost,
          goalsFor: teamData.goalsFor,
          goalsAgainst: teamData.goalsAgainst,
          goalDifference: teamData.goalDifference,
          points: teamData.points,
          order: i + 1
        });
      }

      toast.success(`Miércoles Primera reset with ${miercolesPrimeraTeams.length} official teams!`);
    } catch (error: any) {
      toast.error('Failed to reset division: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const seedMiercolesHistory = async () => {
    setLoading(true);
    const divisionId = 'miercoles-primera';
    const baseDate = new Date('2026-02-11T19:00:00Z'); // Roughly 13 weeks before May 6

    const teamMappings: { [key: string]: string } = {
      "1": "mp-dep-guerrero", "2": "mp-barca", "3": "mp-alebrijes", "4": "mp-los-vagos",
      "5": "mp-ayarza", "6": "mp-nutmeg-city", "7": "mp-athletico-fc", "8": "mp-tlc",
      "9": "mp-canabicos", "10": "mp-lobos", "11": "mp-tzicatlan", "12": "mp-mictlan",
      "13": "mp-fc-mesa", "14": "mp-orizaba", "15": "mp-dep-cats-fc", "16": "mp-los-cochos",
      "17": "mp-jaguares", "18": "mp-los-amigos", "19": "mp-sdt-fc", "20": "mp-hong-kong-sc",
      "21": "mp-tunas-fc", "22": "mp-el-naranjo", "23": "mp-new-castle", "24": "mp-la-habra-fc",
      "25": "mp-los-tejones", "26": "mp-the-dog-pound", "27": "mp-bad-boys"
    };

    const nameToId: { [key: string]: string } = {
      "ALEBRIJES": "mp-alebrijes", "ORIZABA": "mp-orizaba", "ORIZBA": "mp-orizaba", "FC MESA": "mp-fc-mesa",
      "LOS VAGOS": "mp-los-vagos", "LOBOS": "mp-lobos", "JUGUARES": "mp-jaguares", "JAGUARES": "mp-jaguares",
      "JAFUARES": "mp-jaguares", "LOS AMIGOS": "mp-los-amigos", "MICTLAN": "mp-mictlan", "NUTMEG": "mp-nutmeg-city",
      "TZICATLAN": "mp-tzicatlan", "CATS": "mp-dep-cats-fc", "CATS FC": "mp-dep-cats-fc", "ATLETICO": "mp-athletico-fc",
      "BARCA": "mp-barca", "BARÇA": "mp-barca", "BARZA": "mp-barca", "CANABICOS": "mp-canabicos",
      "CABANABICOS": "mp-canabicos", "HONG KONG": "mp-hong-kong-sc", "HONG KOMG": "mp-hong-kong-sc",
      "AYARZA": "mp-ayarza", "TLC": "mp-tlc", "BAD BOYS": "mp-bad-boys", "SDT FC": "mp-sdt-fc",
      "TUNAS": "mp-tunas-fc", "TUNAS FC": "mp-tunas-fc", "TUNA FC": "mp-tunas-fc", "EL NARANJO": "mp-el-naranjo",
      "NEW CASTLE": "mp-new-castle", "LA HABRA": "mp-la-habra-fc", "TEJONES": "mp-los-tejones",
      "BRAÇA": "mp-barca", "DEP GRO": "mp-dep-guerrero", "DEP GUERRERO": "mp-dep-guerrero"
    };

    const rawData = [
      ["ALEBRIJES", "ORIZABA", "FC MESA", "LOS VAGOS", "LOBOS", "JUGUARES", "LOS AMIGOS", "MICTLAN", "DELHI", "NUTMEG", "TZICATLAN", "CATS"],
      ["CANABICOS", "ATLETICO", "JAGUARES", "LOS COCHOS", "NUTMEG", "FC MESA", "DELHI", "HONG KONG", "", "ORIZABA", "LOS AMIGOS", "TUNAS"],
      ["DEP GRO", "CABAÑAS", "LOS VAGOS", "AYARZA", "TLC", "ATLETICO", "LOBOS", "LOS AMIGOS", "MICTLAN", "TUNAS", "HONG KONG", "LOS COCHOS"],
      ["ATLETICO", "CABANABICOS", "ALEBRIJES", "DEP GRO", "ORIZABA", "HONH KONG", "NUTMEG", "LOS COCHOS", "LOBOS", "TLC", "CATS FC", "LOS AMIGOS"],
      ["BAD BOYS", "FC MESA", "MICTLAN", "ALEBRIJES", "SDT FC", "TLC", "CANABICOS", "TZICATLAN", "ATLETICO", "CATS", "DELHI", "JAGUARES"],
      ["FC MESA", "TZICATLAN", "LOS COCHOS", "MICTLAN", "BARÇA", "ORIZABA", "LOS VAGOS", "LOBOS", "LOS AMIGOS", "DEP GRO", "SDT FC", "NEW CASTLE"],
      ["LOS VAGOS", "BRAÇA", "DELHI", "CATS", "LOS AMIGOS", "ALEBRIJES", "FC MESA", "ORIZABA", "AYARZA", "TZICATLAN", "CANABICOS", "TLC"],
      ["CANABICOS", "ALEBRIJES", "AYARZA", "MICTLAN", "TUNAS", "FC MESA", "LOS VAGOS", "LOBOS", "ATLETICO", "", "", ""],
      ["BARÇA", "LOS VAGOS", "ORIZABA", "TLC", "JAGUARES", "TZICATLAN", "AYARZA", "FC MESA", "HONG KONG", "LOS COCHOS", "ATLETICO", "EL NARANJO"],
      ["CABAÑAS", "LOS COCHOS", "TZICATLAN", "LOS AMIGOS", "DEP GRO", "MICTLAN", "ALEBRIJES", "NUTMEG", "LOS VAGOS", "HONG KONG", "TLC", "RIVER PLATE"],
      ["NUTMEG", "LOBOS", "ORIZABA", "MICTLAN", "CANABICOS", "JAGUARES", "AYARZA", "LOS COCHOS", "ATLETICO", "DEP GRO", "SDT FC", ""],
      ["OCOTEPEC", "CATS", "AYARZA", "NUTMEG", "TZICATLAN", "LOBOS", "TLC", "DEP GUERRERO", "ALEBRIJES", "JAGUARES", "TUNAS FC", "FC MESA"],
      ["NUTMEG", "AYARZA", "DEP GRO", "BAD BOYS", "LOS COCHOS", "BARÇA", "ATLETICO", "CANABICOS", "TLC", "LOS AMIGOS", "ORIZABA", "MICTLAN"],
      ["JAGUARES", "DEP GRO", "CANABICOS", "TZICATLAN", "LOS VAGOS", "NUTMEG", "SDT FC", "ATLETICO", "FC CATS", "BARÇA", "FC MESA", "HONG KOMG"],
      ["ENSENADA", "MICTLAN", "BAD BOYS", "ATLETICO", "DELHI", "SDT FC", "TUNA FC", "JAFUARES", "ORIZABA", "AYARZA", "LOS VAGOS", "DEP GRO"],
      ["OCOTEPEC", "LOBOS", "NUTMEG", "BARCA", "FC MESA", "LOS AMIGOS", "HONG KONG", "LOS VAGOS", "TZICATLAN", "CANABICOS", "JAGUARES", "ALEBRIJES"],
      ["ORIZBA", "BAD BOYS", "BARÇA", "DELHI", "CANABICOS", "DEP GRO", "TZICATLAN", "CATS", "SDT FC", "MICTLAN", "LOS COCHOS", "AYARZA"],
      ["", "", "", "LOBOS", "ATLETICO", "LOS COCHOS", "DEP GRO", "ALEBRIJES", "NUTMEG", "FC MESA", "BARÇA", "LOS VAGOS"],
      ["", "", "", "", "AYARZA", "CATS", "ORIZABA", "HONG KONG", "JAGUARES", "DELHI", "NUTMEG", "TZICATLAN"],
      ["", "", "", "BARÇA", "LOS VAGOS", "LOS COCHOS", "SDT FC", "CANABICOS", "LOBOS", "ALEBRIJES", "ORIZABA", ""],
      ["", "", "", "", "DELHI", "CATS", "TLC", "RIVER PLATE", "ALEBRIJES", "MICTLAN", "BARZA", ""],
      ["", "", "", "", "", "", "CANABICOS", "", "", "", "", ""],
      ["", "", "", "", "", "", "NUTMEG", "", "", "", "", ""]
    ];

    try {
      const processedMatches = new Set<string>();

      for (let rowIndex = 0; rowIndex < rawData.length; rowIndex++) {
        const team1Id = teamMappings[(rowIndex + 1).toString()];
        if (!team1Id) continue;

        const opponents = rawData[rowIndex];
        for (let jIndex = 0; jIndex < opponents.length; jIndex++) {
          const round = jIndex + 1;
          const opponentName = opponents[jIndex];
          if (!opponentName) continue;

          const team2Id = nameToId[opponentName.toUpperCase().trim()];
          if (!team2Id) continue; // Skip unknown teams like "DELHI" or "CABAÑAS"

          // Create a stable key for this round and pair
          const pair = [team1Id, team2Id].sort();
          const key = `${round}-${pair[0]}-${pair[1]}`;

          if (processedMatches.has(key)) continue;
          processedMatches.add(key);

          const matchId = `hist-j${round}-${team1Id}-${team2Id}`;
          const matchDate = new Date(baseDate.getTime() + (round - 1) * 7 * 24 * 60 * 60 * 1000).toISOString();

          await firebaseService.createDocument('matches', matchId, {
            id: matchId,
            homeTeamId: team1Id,
            awayTeamId: team2Id,
            divisionId: divisionId,
            date: matchDate,
            status: 'completed',
            homeScore: 0,
            awayScore: 0,
            round: round,
            location: 'Field #1'
          });
        }
      }
      toast.success('Schedule history (J1-J12) uploaded successfully!');
    } catch (error: any) {
      toast.error('Failed to upload history: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const seedMiercolesJornada13 = async () => {
    setLoading(true);
    const divisionId = 'miercoles-primera';
    const jornadaDate = '2026-05-06T19:00:00Z';
    const round = 13;

    const results = [
      { home: "ORIZABA", away: "LA HABRA FC", hs: 1, as: 0 },
      { home: "LOS AMIGOS", away: "EL NARANJO", hs: 2, as: 1 },
      { home: "AYARZA", away: "TUNAS FC", hs: 2, as: 0 },
      { home: "ALEBRIJES", away: "LOS TEJONES", hs: 5, as: 1 },
      { home: "DEP GUERRERO", away: "ATHLETICO FC", hs: 3, as: 0 },
      { home: "SDT FC", away: "NEW CASTLE", hs: 3, as: 2 },
      { home: "TLC", away: "LOS COCHOS", hs: 3, as: 2 },
      { home: "CANABICOS", away: "DEP CATS FC", hs: 3, as: 1 },
      { home: "TZICATLAN", away: "THE DOG POUND", hs: 6, as: 3 },
      { home: "LOS VAGOS", away: "MICTLAN", hs: 3, as: 1 },
      { home: "FC MESA", away: "HONG KONG SC", hs: 5, as: 0 },
      { home: "LOBOS", away: "BARCA", hs: 3, as: 0 },
      { home: "JAGUARES", away: "NUTMEG CITY", hs: 1, as: 0 }
    ];

    try {
      for (const res of results) {
        const homeId = `mp-${res.home.toLowerCase().replace(/\s+/g, '-')}`;
        const awayId = `mp-${res.away.toLowerCase().replace(/\s+/g, '-')}`;
        const matchId = `res-j13-${homeId}-${awayId}`;

        await firebaseService.createDocument('matches', matchId, {
          id: matchId,
          homeTeamId: homeId,
          awayTeamId: awayId,
          divisionId: divisionId,
          date: jornadaDate,
          status: 'completed',
          homeScore: res.hs,
          awayScore: res.as,
          round: round,
          location: 'Cabrillo/Santa Anita Park'
        });
      }
      toast.success('Jornada #13 results uploaded successfully!');
    } catch (error: any) {
      toast.error('Failed to upload results: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const seedMiercolesJornada14 = async () => {
    setLoading(true);
    const divisionId = 'miercoles-primera';
    const jornadaDate = '2026-05-13T19:00:00Z';
    const round = 14;

    const results = [
      { home: "EL NARANJO", away: "LOS VAGOS", hs: 3, as: 3, loc: 'Santa Anita #1' },
      { home: "NUTMEG CITY", away: "LOS TEJONES", hs: 4, as: 1, loc: 'Santa Anita #1' },
      { home: "SDT FC", away: "BARCA", hs: 1, as: 0, loc: 'Santa Anita #1' },
      { home: "LA HABRA FC", away: "LOBOS", hs: 1, as: 2, loc: 'Santa Anita #2' },
      { home: "DEP GUERRERO", away: "AYARZA", hs: 5, as: 2, loc: 'Santa Anita #2' },
      { home: "NEW CASTLE", away: "PACIFICO", hs: 1, as: 7, loc: 'Santa Anita #2' },
      { home: "TLC", away: "THE DOG POUND", hs: 2, as: 4, loc: 'Cabrillo #1' },
      { home: "MICTLAN", away: "CANABICOS", hs: 2, as: 2, loc: 'Cabrillo #1' },
      { home: "BAD BOYS", away: "DEP CATS FC", hs: 2, as: 0, loc: 'Cabrillo #1' },
      { home: "LOS AMIGOS", away: "TZICATLAN", hs: 5, as: 0, loc: 'Cabrillo #1' },
      { home: "ALEBRIJES", away: "FC MESA", hs: 1, as: 4, loc: 'Cabrillo #2' },
      { home: "JAGUARES", away: "HONG KONG SC", hs: 3, as: 2, loc: 'Cabrillo #2' },
      { home: "TUNAS FC", away: "ATHLETICO FC", hs: 3, as: 0, loc: 'Cabrillo #2' },
      { home: "LOS COCHOS", away: "ORIZABA", hs: 6, as: 4, loc: 'Cabrillo #2' }
    ];

    try {
      // 1. Upload match records
      for (const res of results) {
        const homeId = `mp-${res.home.toLowerCase().replace(/\s+/g, '-')}`;
        const awayId = `mp-${res.away.toLowerCase().replace(/\s+/g, '-')}`;
        const matchId = `res-j14-${homeId}-${awayId}`;

        await firebaseService.createDocument('matches', matchId, {
          id: matchId,
          homeTeamId: homeId,
          awayTeamId: awayId,
          divisionId: divisionId,
          date: jornadaDate,
          status: 'completed',
          homeScore: res.hs,
          awayScore: res.as,
          round: round,
          location: res.loc
        });
      }

      // 2. Update teams stats in DB
      for (const teamData of miercolesPrimeraTeams) {
        const teamId = `mp-${teamData.name.toLowerCase().replace(/\s+/g, '-')}`;
        await firebaseService.updateDocument('teams', teamId, {
          played: teamData.played,
          won: teamData.won,
          drawn: teamData.drawn,
          lost: teamData.lost,
          goalsFor: teamData.goalsFor,
          goalsAgainst: teamData.goalsAgainst,
          goalDifference: teamData.goalDifference,
          points: teamData.points
        });
      }

      toast.success('Jornada #14 results uploaded and standings updated!');
    } catch (error: any) {
      toast.error('Failed to sync J14: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetLeague = async () => {
    setLoading(true);
    try {
      // 1. Clear existing data
      const collections = ['teams', 'matches', 'players', 'submissions'];
      for (const col of collections) {
        const docs = await firebaseService.getCollection(col);
        for (const d of docs) {
          await firebaseService.deleteDocument(col, d.id);
        }
      }

      // 2. Create Teams and Players
      let teamGlobalIndex = 1;
      for (const division of leagueData) {
        for (const teamInfo of division.teams) {
          const teamId = `team-${teamGlobalIndex}`;
          
          // Create Team
          await firebaseService.createDocument('teams', teamId, {
            id: teamId,
            name: teamInfo.name,
            divisionId: division.divisionId,
            played: 0,
            won: 0,
            drawn: 0,
            lost: 0,
            goalsFor: 0,
            goalsAgainst: 0,
            goalDifference: 0,
            points: 0,
            order: teamGlobalIndex
          });

          // Create Players (Scorers)
          for (const scorerName of teamInfo.scorers) {
            const playerId = `player-${teamId}-${scorerName.toLowerCase().replace(/\s+/g, '-')}`;
            await firebaseService.createDocument('players', playerId, {
              id: playerId,
              name: scorerName,
              teamId: teamId,
              divisionId: division.divisionId,
              goalsCount: Math.floor(Math.random() * 10) + 5, // Random initial goals for visual variety
              number: (Math.floor(Math.random() * 99) + 1).toString()
            });
          }

          teamGlobalIndex++;
        }
      }

      toast.success('League reset successfully with 48 official teams across all divisions!');
    } catch (error: any) {
      toast.error('Reset failed: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const seedTestData = async () => {
    setLoading(true);
    try {
      // 1. Ensure we have teams
      const teams = await firebaseService.getCollection('teams');
      if (teams.length < 2) {
        throw new Error('Please reset league first to create teams!');
      }

      // 2. Create Test Referee
      const refId = 'test-ref-001';
      await firebaseService.createDocument('users', refId, {
        uid: refId,
        name: 'Carlos Arbitro (Test)',
        email: 'referee@example.com',
        role: 'referee'
      });

      // 3. Create a match for this referee
      const testMatchId = `test-match-${Date.now()}`;
      await firebaseService.createDocument('matches', testMatchId, {
        id: testMatchId,
        homeTeamId: teams[0].id,
        awayTeamId: teams[1].id,
        date: new Date(Date.now() + 3600000).toISOString(),
        status: 'upcoming',
        location: 'Milla #1 (Field A)',
        refereeId: refId,
        note: 'Test Match for Referee Submission'
      });

      toast.success('Test Referee and Match created!');
    } catch (error: any) {
      toast.error('Test data fail: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-indigo-200 bg-indigo-50 rounded-[24px] shadow-sm border mt-6">
        <CardHeader>
          <CardTitle className="text-indigo-600 font-serif">Update Miércoles Primera</CardTitle>
          <CardDescription className="text-indigo-900/60 font-medium">
            Reset only the Miércoles Primera division with the official 27 teams and their current season stats as of May 6, 2026.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={resetMiercolesPrimera} disabled={loading} variant="default" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold w-full">
            {loading ? 'Processing...' : 'Sync Division Stats (27 Teams)'}
          </Button>
          <Button onClick={seedMiercolesJornada14} disabled={loading} variant="default" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold w-full">
            {loading ? 'Processing...' : 'Sync Jornada #14 Results (May 13)'}
          </Button>
          <p className="text-[10px] text-center text-grayish px-4">
            Note: This adds J14 matches AND updates the standings points.
          </p>
          <Button onClick={seedMiercolesJornada13} disabled={loading} variant="outline" className="border-emerald-600 text-emerald-600 hover:bg-emerald-50 rounded-xl font-bold w-full">
            {loading ? 'Processing...' : 'Sync Jornada #13 Results (May 6)'}
          </Button>
          <Button onClick={seedMiercolesHistory} disabled={loading} variant="outline" className="border-indigo-600 text-indigo-600 hover:bg-indigo-50 rounded-xl font-bold w-full">
            {loading ? 'Processing...' : 'Seed Season Match History (J1-J12)'}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-red-200 bg-red-50 rounded-[24px] shadow-sm mt-6">
        <CardHeader>
          <CardTitle className="text-red-600 font-serif">Clean & Reset League</CardTitle>
          <CardDescription className="text-grayish">
            Warning: This will delete ALL teams, matches, and players, then create the 13 official teams with zero stats.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={resetLeague} disabled={loading} variant="destructive" className="rounded-xl font-bold">
            {loading ? 'Cleaning...' : 'Wipe & Reset (48 Teams)'}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-accent-blue/20 bg-accent-blue/5 rounded-[24px] shadow-sm border">
        <CardHeader>
          <CardTitle className="text-accent-blue font-serif">Referee Testing</CardTitle>
          <CardDescription className="text-grayish">
            Quickly create a test referee and a scheduled match to test the submission flow.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={seedTestData} disabled={loading} variant="default" className="bg-accent-blue hover:bg-accent-blue/90 text-white rounded-xl font-bold">
            {loading ? 'Creating...' : 'Create Test Ref & Match'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
