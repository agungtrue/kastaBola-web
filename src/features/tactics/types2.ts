export type PlayerRole = 'GK' | 'CB' | 'LB' | 'RB' | 'LM' | 'CM' | 'RM' | 'ST' | 'LW' | 'RW' | 'SUB';

export interface TacticalPlayer {
  id: string;
  number: number;
  nickname: string;
  fullName?: string;
  role: PlayerRole;
  x?: number; // 0-100%
  y?: number; // 0-100%
  rating?: number; // KPR (Kastabola Player Rating)
  goals?: number;
  assists?: number;
  instructions?: string;
  avatarUrl?: string;
  isSubstitute?: boolean;
  isCaptain?: boolean;
}

export interface FormationPreset {
  id: string;
  name: string;
  format: string; // "8v8", "7v7", "11v11"
  startingPlayers: TacticalPlayer[];
  benchPlayers: TacticalPlayer[];
}

export const FORMATIONS_PRESETS: FormationPreset[] = [
  {
    id: '3-3-1',
    name: '3 - 3 - 1',
    format: 'MINI SOCCER 8v8',
    startingPlayers: [
      { id: '1', number: 1, nickname: 'Agung', role: 'GK', x: 50, y: 88, rating: 7.8, goals: 0, assists: 1, instructions: 'Build up dari bawah, distribusikan ke LB/RB.' },
      { id: '2', number: 4, nickname: 'Dons BWG', role: 'LB', x: 22, y: 70, rating: 7.2, goals: 1, assists: 2, instructions: 'Overlap saat winger masuk ke dalam.' },
      { id: '3', number: 2, nickname: 'Ryan Ayam', role: 'CB', x: 50, y: 72, rating: 8.1, goals: 0, assists: 0, instructions: 'Komando lini belakang, sapu bersih bola udara.' },
      { id: '4', number: 3, nickname: 'Abg Aspal', role: 'RB', x: 78, y: 70, rating: 7.0, goals: 0, assists: 1, instructions: 'Jaga kedalaman pertahanan kanan.' },
      { id: '5', number: 5, isCaptain: true, nickname: 'Ulis Cobra', role: 'LM', x: 20, y: 45, rating: 7.9, goals: 4, assists: 3, instructions: 'Eksploitasi ruang kosong sayap kiri.' },
      { id: '6', number: 6, nickname: 'Ayi Cedera', role: 'CM', x: 50, y: 46, rating: 8.5, goals: 2, assists: 6, instructions: 'Metronom tim, pembagi arah serangan.' },
      { id: '7', number: 7, nickname: 'Ger SP1', role: 'RM', x: 80, y: 45, rating: 7.4, goals: 3, assists: 2, instructions: 'Cut inside ke kotak penalti.' },
      { id: '8', number: 8, nickname: 'Lutunggal', role: 'ST', x: 50, y: 20, rating: 8.8, goals: 9, assists: 1, instructions: 'Target man, finishing & pressing bek lawan.' },
    ],
    benchPlayers: [
      { id: '9', number: 12, nickname: 'Didi', role: 'SUB', rating: 6.8, goals: 1, assists: 0, isSubstitute: true, instructions: 'Bek pelapis siap masuk.' },
      { id: '10', number: 14, nickname: 'Fajar', role: 'SUB', rating: 7.1, goals: 2, assists: 1, isSubstitute: true, instructions: 'Gelandang jangkar pelapis.' },
      { id: '11', number: 17, nickname: 'Galang', role: 'SUB', rating: 7.5, goals: 5, assists: 0, isSubstitute: true, instructions: 'Striker super-sub.' },
      { id: '12', number: 18, nickname: 'Indra', role: 'SUB', rating: 7.5, goals: 5, assists: 0, isSubstitute: true, instructions: 'Striker super-sub.' },

    ],
  },
  {
    id: '2-3-2',
    name: '2 - 3 - 2',
    format: 'MINI SOCCER 8v8 (ATTACKING)',
    startingPlayers: [
      { id: '1', number: 1, nickname: 'Agung', role: 'GK', x: 50, y: 88, rating: 7.8 },
      { id: '2', number: 2, nickname: 'Ryan Ayam', role: 'CB', x: 35, y: 72, rating: 8.1 },
      { id: '3', number: 3, nickname: 'Abg Aspal', role: 'CB', x: 65, y: 72, rating: 7.0 },
      { id: '4', number: 5, isCaptain: true, nickname: 'Ulis Cobra', role: 'LM', x: 18, y: 46, rating: 7.9 },
      { id: '5', number: 6, nickname: 'Ayi Cedera', role: 'CM', x: 50, y: 50, rating: 8.5 },
      { id: '6', number: 7, nickname: 'Ger SP1', role: 'RM', x: 82, y: 46, rating: 7.4 },
      { id: '7', number: 4, nickname: 'Dons BWG', role: 'ST', x: 35, y: 22, rating: 7.2 },
      { id: '8', number: 8, nickname: 'Lutunggal', role: 'ST', x: 65, y: 22, rating: 8.8 },
    ],
    benchPlayers: [
      { id: '9', number: 12, nickname: 'Didi', role: 'SUB', rating: 6.8, goals: 1, assists: 0, isSubstitute: true, instructions: 'Bek pelapis siap masuk.' },
      { id: '10', number: 14, nickname: 'Fajar', role: 'SUB', rating: 7.1, goals: 2, assists: 1, isSubstitute: true, instructions: 'Gelandang jangkar pelapis.' },
      { id: '11', number: 17, nickname: 'Galang', role: 'SUB', rating: 7.5, goals: 5, assists: 0, isSubstitute: true, instructions: 'Striker super-sub.' },
      { id: '12', number: 18, nickname: 'Indra', role: 'SUB', rating: 7.5, goals: 5, assists: 0, isSubstitute: true, instructions: 'Striker super-sub.' },
    ],
  },
];