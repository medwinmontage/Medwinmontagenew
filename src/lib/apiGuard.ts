import 'server-only';
import { NextResponse } from 'next/server';

/**
 * Wraps a route handler so an unexpected crash (database down, a missing setting …) is logged for Vercel → Logs and answered
 * with a JSON message the page can show — instead of a bare "Internal Server Error" that the forms report only as "failed".
 */
export function guarded<A extends unknown[]>(label: string, handler: (...args: A) => Promise<Response>) {
  return async (...args: A): Promise<Response> => {
    try {
      return await handler(...args);
    } catch (err) {
      const e = err as { code?: string; message?: string };
      console.error(`[api] ${label} failed${e?.code ? ` (${e.code})` : ''}: ${String(e?.message || err).split('\n').slice(-2).join(' ').slice(0, 300)}`);
      return NextResponse.json({ error: 'The server could not finish that just now. Please try again in a minute.', code: 'server_error' }, { status: 500 });
    }
  };
}
