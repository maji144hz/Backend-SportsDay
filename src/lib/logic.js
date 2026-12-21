export const total = (quarters) => quarters.reduce((s, n) => s + n, 0);

export const winnerOf = ({ home, away }) => {
  const h = total(home);
  const a = total(away);
  return h > a ? 'home' : a > h ? 'away' : 'draw';
};
