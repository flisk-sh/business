// Made-up data, so the template shows something. A real portal deletes this file (bun run setup does it).
export type Status = 'live' | 'building' | 'failed' | 'asleep';
export interface Project { id: string; name: string; site: string; status: Status; visitors: number; owner: string; updated: string }

export const STATUS: Record<Status, { label: string; variant: 'success' | 'accent' | 'error' | 'neutral' }> = {
  live: { label: 'Live', variant: 'success' },
  building: { label: 'Building', variant: 'accent' },
  failed: { label: 'Failed', variant: 'error' },
  asleep: { label: 'Asleep', variant: 'neutral' },
};

const names = ['Corner Bakery', 'Night Garden', 'Paper Boats', 'Blue Kettle', 'Slow Bikes', 'Lamp Repair', 'North Coffee', 'Tiny Theatre', 'Good Stairs', 'Wedding of Ana', 'Red Lantern', 'Salt and Fig', 'Open Kitchen', 'River Yoga', 'Old Maps', 'Plant Doctor', 'Second Chair', 'Quiet Radio', 'Half Moon Books', 'Stone Oven', 'Kite Club', 'Warm Wool', 'Attic Finds', 'Local Honey'];
const owners = ['ana', 'marko', 'jun', 'sofia'];
const states: Status[] = ['live', 'live', 'asleep', 'live', 'building', 'live', 'failed', 'live'];
export const projects: Project[] = names.map((name, i) => {
  const id = name.toLowerCase().replace(/[^a-z]+/g, '-');
  return { id, name, site: `${id}.example.com`, status: states[i % states.length] ?? 'live', visitors: 240 + ((i * 379) % 2400), owner: owners[i % owners.length] ?? 'ana', updated: new Date(Date.UTC(2026, 11, 22 - i, 9, (i * 13) % 60)).toISOString() };
});

export const visits = Array.from({ length: 30 }, (_, i) => {
  const people = Math.round(420 + 160 * Math.sin(i / 3.2) + i * 9);
  return { at: `${i + 1 > 8 ? 'Dec' : 'Nov'} ${i + 1 > 8 ? i - 7 : i + 23}`, people, views: Math.round(people * 2.3 + 60 * Math.cos(i)) };
});
