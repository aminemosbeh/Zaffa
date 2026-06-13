// Illustrations au trait + couleurs par catégorie (partagées dans toute l'app)
export const CAT_COLORS = {
  salle: ['#6E2040', '#8a2c52'], photo: ['#3a2356', '#6a4a92'], traiteur: ['#8a5a26', '#b3833f'],
  deco: ['#0f5350', '#3a8f87'], musique: ['#974024', '#c4703f'], robe: ['#9c4060', '#c4738c'],
  beaute: ['#9c2f62', '#c46a96'], planner: ['#114b48', '#357f6a'], pack: ['#6E2040', '#A9802E'],
  honeymoon: ['#235e8a', '#4a86b8'], voiture: ['#243f5e', '#456e96'], bijoux: ['#7a5e1e', '#b3933c'],
  henna: ['#8a3a1e', '#b85a34'], invit: ['#7a3a5e', '#a86a8c'], gateau: ['#8a6a24', '#b89540'],
  costume: ['#2e1a2a', '#4a3145'], cadeaux: ['#a04a3a', '#cf7a5a'], son: ['#5a2a6e', '#8a5aa0'],
  securite: ['#33414f', '#55697d'], hebergement: ['#1f5e4a', '#3a8f6e'], mobilier: ['#7a5a3a', '#a8845a'],
};
const PATHS = {
  salle: 'M22 80V52a28 28 0 0 1 56 0v28M50 20v14M30 40q20-9 40 0M30 40v9M50 34v18M70 40v9',
  photo: 'M25 42h50v32H25zM40 42l4-7h12l4 7',
  traiteur: 'M22 72h56M30 72a20 20 0 0 1 40 0M50 52v-7',
  deco: 'M50 84c0-26 0-34 0-50M50 62c-11-3-15-10-13-17 9 0 13 7 13 14M50 54c11-4 15-11 13-18-9 0-13 7-13 15',
  musique: 'M40 34h20l-4 22q-6 6-12 0zM46 56l-2 18h12l-2-18M42 74h16',
  robe: 'M43 30l7-5 7 5M43 30l3 20h8l3-20M46 50L32 82h36L54 50M40 65h20',
  beaute: 'M48 26a16 16 0 1 0 0 32 16 16 0 0 0 0-32M48 58v20M44 80h8',
  planner: 'M32 30h36v50H32zM43 26h14v7H43zM40 46l2.5 2.5 4-5M50 47h11M40 70h21',
  pack: 'M28 46h44v30H28zM28 56h44M50 46v30',
  honeymoon: 'M80 28L20 52l22 6 6 22 10-16zM80 28L48 64',
  voiture: 'M20 66h60M26 66c-2-12 2-16 10-16h24c8 0 12 4 14 16M38 50l4-9h14l4 9',
  bijoux: 'M50 58m-16 0a16 16 0 1 0 32 0 16 16 0 1 0-32 0M42 38h16l-8 11z',
  henna: 'M34 58V42M42 52V36M50 52V38M58 54V44M30 60c0 12 9 20 21 20s21-8 21-21',
  invit: 'M26 32h48v36H26zM26 36l24 18 24-18',
  gateau: 'M36 38h28v12H36zM31 50h38v14H31zM26 64h48v14H26zM50 38v-8',
  costume: 'M38 32l12 12 12-12M50 44v36M44 38l-5 42M56 38l5 42',
  cadeaux: 'M34 44h32l-3 36H37zM42 44v-3a8 8 0 0 1 16 0v3',
  son: 'M36 26h28v48H36zM50 42m-6 0a6 6 0 1 0 12 0 6 6 0 1 0-12 0',
  securite: 'M50 24l22 8v17c0 16-10 25-22 29-12-4-22-13-22-29V32zM41 50l6 6 13-14',
  hebergement: 'M22 58V42M22 58h56v10M22 68h56M50 58V46h20a8 8 0 0 1 8 8v4',
  mobilier: 'M20 74L50 28l30 46M50 28v46M40 74l10-16 10 16',
};
export function Illo({ id, ...rest }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" {...rest}>
      {(PATHS[id] || PATHS.salle).split('M').filter(Boolean).map((d, i) => <path key={i} d={'M' + d} />)}
    </svg>
  );
}
export const grad = (id) => { const c = CAT_COLORS[id] || CAT_COLORS.salle; return `linear-gradient(140deg,${c[0]},${c[1]})`; };
export const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
