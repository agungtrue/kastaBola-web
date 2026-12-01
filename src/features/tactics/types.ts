export type PlayerRole = 'GK' | 'CB' | 'LB' | 'RB' | 'LM' | 'CM' | 'RM' | 'ST' | 'LW' | 'RW';

export interface TacticalPlayer {
  id: string;
  number: number;
  nickname: string;
  role: PlayerRole;
  x: number; // 0 - 100% (Sumbu horizontal)
  y: number; // 0 - 100% (Sumbu vertikal dari atas ke bawah)
  instructions?: string;
}

export interface FormationPreset {
  id: string;
  name: string; // Misal "3-3-1", "4-3-3"
  format: string; // "8v8", "11v11", "5v5"
  players: TacticalPlayer[];
}

// Preset Default: 3-3-1 Mini Soccer (8 Pemain)
export const FORMATION_3_3_1: FormationPreset = {
  id: '3-3-1',
  name: '3 - 3 - 1',
  format: 'MINI SOCCER 8v8',
  players: [
    { id: '1', number: 1, nickname: 'Agung', role: 'GK', x: 50, y: 88, instructions: 'Menjaga gawang, build up.' },
    { id: '2', number: 4, nickname: 'Dons BWG', role: 'LB', x: 20, y: 68, instructions: 'Jaga kiri, bantu serangan.' },
    { id: '3', number: 2, nickname: 'Ryan Ayam', role: 'CB', x: 50, y: 70, instructions: 'Jaga pertahanan, stop striker lawan.' },
    { id: '4', number: 3, nickname: 'Abg Aspal', role: 'RB', x: 80, y: 68, instructions: 'Jaga kanan, bantu serangan.' },
    { id: '5', number: 5, nickname: 'Ulis Cobra', role: 'LM', x: 20, y: 45, instructions: 'Tutup kiri, overlap saat menyerang.' },
    { id: '6', number: 6, nickname: 'Ayi Cedera', role: 'CM', x: 50, y: 45, instructions: 'Pengatur permainan, penghubung.' },
    { id: '7', number: 7, nickname: 'Ger SP1', role: 'RM', x: 80, y: 45, instructions: 'Tutup kanan, bantu serangan.' },
    { id: '8', number: 8, nickname: 'Lutunggal', role: 'ST', x: 50, y: 20, instructions: 'Target serangan, cari ruang.' },
  ],
};