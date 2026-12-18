import type { Group } from '@/types';

/**
 * Grupos de demonstração (mock local). Quando as tabelas de grupos existirem no
 * Supabase, troque por uma consulta; a forma dos dados já é a mesma.
 */
export function seedGroups(): Group[] {
  const now = Date.now();
  return [
    {
      id: 'g-calculo',
      name: 'Cálculo 1',
      type: 'public',
      ephemeral: 'off',
      password: undefined,
      joined: false,
      pending: false,
      members: [
        { id: 'm1', name: 'Carla', role: 'Dono' },
        { id: 'm2', name: 'Marina', role: 'Moderador', studyingSeconds: 42 * 60 + 10 },
        { id: 'm3', name: 'Lucas', role: 'Membro', studyingSeconds: 75 * 60 + 3 },
        { id: 'm4', name: 'Júlia', role: 'Membro', studyingSeconds: 8 * 60 + 51 },
        ...Array.from({ length: 14 }, (_, i) => ({
          id: `mx${i}`,
          name: `Membro ${i + 5}`,
          role: 'Membro' as const,
        })),
      ],
      messages: [
        { id: 'c1', author: 'Marina', text: 'Alguém fez o exercício 3?', at: now - 3_600_000 },
        { id: 'c2', author: 'Lucas', text: 'Fiz! Te mando a resolução.', at: now - 3_000_000 },
        { id: 'c3', author: '', text: 'João saiu do grupo', at: now - 2_400_000, system: true },
      ],
    },
    {
      id: 'g-prog',
      name: 'Prova de Programação',
      type: 'password',
      ephemeral: 'off',
      password: 'prova2027',
      joined: false,
      pending: false,
      members: [
        { id: 'p1', name: 'Rafael', role: 'Dono' },
        ...Array.from({ length: 8 }, (_, i) => ({
          id: `px${i}`,
          name: `Membro ${i + 2}`,
          role: 'Membro' as const,
        })),
      ],
      messages: [],
    },
    {
      id: 'g-alg',
      name: 'Álgebra em dupla',
      type: 'approval',
      ephemeral: 'off',
      password: undefined,
      joined: false,
      pending: false,
      members: [
        { id: 'a1', name: 'Beatriz', role: 'Dono' },
        { id: 'a2', name: 'Pedro', role: 'Moderador' },
        ...Array.from({ length: 10 }, (_, i) => ({
          id: `ax${i}`,
          name: `Membro ${i + 3}`,
          role: 'Membro' as const,
        })),
      ],
      messages: [],
    },
  ];
}
