import type { Item } from '../shared/modes';

const files = import.meta.glob('./photos/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const byKey: Record<string, string> = {};
for (const [p, url] of Object.entries(files)) byKey[p.replace('./photos/', '').replace('.webp', '')] = url;

export const photoFor = (item: Item): string | undefined => byKey[item.id.replace(/^([a-z]+)-\d+-/, '$1-')];

/* Real photo when we have one, drawn emoji otherwise */
export const Pic = ({ item }: { item: Item }) => {
  const u = photoFor(item);
  return u ? <img className="pic" src={u} alt={item.name} draggable={false} /> : <>{item.emoji}</>;
};
