// Loads the shipped data files and checks each against its Zod schema (#36).
import type { FeatureCollection } from 'geojson';
import type { z } from 'zod';
import { buildingsFile, roadsFile, transitFile, zonesFile } from '@/engine/schema';

export interface AppData {
  zones: FeatureCollection;
  transit: FeatureCollection;
  roads: FeatureCollection;
  buildings: FeatureCollection;
}

async function load(name: string, schema: z.ZodType): Promise<FeatureCollection> {
  const url = `data/${name}.geojson`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url} (HTTP ${res.status})`);
  const json: unknown = await res.json();
  const check = schema.safeParse(json);
  if (!check.success) {
    const issue = check.error.issues[0];
    throw new Error(`${url} failed its schema check at ${issue.path.join('.')}: ${issue.message}`);
  }
  // Use the raw JSON (not Zod's output) so feature ids survive.
  return json as FeatureCollection;
}

let cache: Promise<AppData> | null = null;
export function loadData(): Promise<AppData> {
  cache ??= Promise.all([
    load('zones', zonesFile),
    load('transit', transitFile),
    load('roads', roadsFile),
    load('buildings', buildingsFile),
  ]).then(([zones, transit, roads, buildings]) => ({ zones, transit, roads, buildings }));
  return cache;
}
