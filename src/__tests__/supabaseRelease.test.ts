import { describe, expect, it } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { usePlanner } from '../store/usePlanner';
import { startSupabaseSync } from '../lib/persistence/supabaseSync';
import { RELEASE_MARKER_ID } from '../lib/projectData';

type Row = Record<string, unknown>;
const tick = (ms = 15) => new Promise((r) => setTimeout(r, ms));

/** Supabase en memoria: tablas, upsert/delete y eventos Realtime (incluye el eco propio). */
function mockSupabase() {
  const tables = new Map<string, Map<string, Row>>();
  const t = (n: string) => tables.get(n) ?? tables.set(n, new Map()).get(n)!;
  const listeners: ((p: Row) => void)[] = [];
  let writes = 0;
  const emit = (table: string, eventType: string, row: Row) =>
    setTimeout(() => listeners.forEach((l) => l({ table, eventType, new: eventType === 'DELETE' ? {} : JSON.parse(JSON.stringify(row)), old: { id: row.id } })), 0);
  const client = {
    from(table: string) {
      const rows = () => [...t(table).values()].map((r) => JSON.parse(JSON.stringify(r)));
      const result = () => Promise.resolve({ data: rows(), error: null });
      return {
        select: () => ({
          eq: (_c: string, v: unknown) => ({ maybeSingle: () => Promise.resolve({ data: t(table).get(String(v)) ?? null, error: null }) }),
          order: () => ({ limit: () => result() }),
          then: (res: (v: unknown) => unknown, rej?: (e: unknown) => unknown) => result().then(res, rej),
        }),
        upsert: (input: Row | Row[]) => {
          for (const r of Array.isArray(input) ? input : [input]) { writes++; t(table).set(String(r.id), r); emit(table, 'UPDATE', r); }
          return Promise.resolve({ error: null });
        },
        delete: () => ({
          in: (_c: string, ids: string[]) => { for (const id of ids) { t(table).delete(id); emit(table, 'DELETE', { id }); } return Promise.resolve({ error: null }); },
        }),
      };
    },
    channel: () => ({ on: (_e: string, _f: unknown, cb: (p: Row) => void) => { listeners.push(cb); return { subscribe: () => undefined }; } }),
  };
  return {
    client: client as unknown as SupabaseClient,
    tables,
    writes: () => writes,
    /** Otro integrante cambia una fila. */
    remoteUpsert: (table: string, row: Row) => { t(table).set(String(row.id), row); emit(table, 'UPDATE', row); },
    remoteDelete: (table: string, id: string) => { t(table).delete(id); emit(table, 'DELETE', { id }); },
  };
}

describe('publicación de datos del proyecto', () => {
  it('reemplaza una sola vez una base con datos antiguos por la versión publicada', async () => {
    const db = mockSupabase();
    // Base antigua: otro proyecto, sin la marca de la versión publicada.
    db.tables.set('project', new Map([['main', { id: 'main', name: 'Antiguo', description: '', start_date: '2026-01-01', end_date: '2026-02-01', weighting_mode: 'equal' }]]));
    db.tables.set('members', new Map([['old-m', { id: 'old-m', name: 'Viejo', role: '', color_index: 0, created_at: '2026-01-01T00:00:00Z' }]]));
    db.tables.set('tasks', new Map([['old-t', { id: 'old-t', title: 'Tarea vieja', status: 'pending', assignee_id: 'old-m' }]]));
    await startSupabaseSync(db.client);
    await tick();
    const st = usePlanner.getState();
    expect(st.project.name).toContain('Vidawasi');
    expect(db.tables.get('tasks')!.has('old-t')).toBe(false);
    expect(db.tables.get('members')!.has('old-m')).toBe(false);
    expect(db.tables.get('tasks')!.size).toBe(st.tasks.length);
    expect([...db.tables.get('tasks')!.values()].every((t) => t.status === 'done')).toBe(true);
    expect(db.tables.get('history')!.has(RELEASE_MARKER_ID)).toBe(true);
  });
});
