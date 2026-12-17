import { randomBytes, randomInt } from 'node:crypto';
import { DAAN_VENUES, type VenueCategory } from '../../../data/venues';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const ttl = 86400;
const maxVoters = 200;
const maxLocalRooms = 300;
const roomId = /^[a-f0-9]{24}$/;
const secretId = /^[a-f0-9]{48}$/;
type Draw = { category: VenueCategory; venueId: string; entries: string[] };
type Room = { host: string; expires: number; candidates: string[]; votes: Record<string, string>; draw: Draw | null };
const venues = new Map(DAAN_VENUES.map(({ id, category }) => [id, category]));
const globalStore = globalThis as typeof globalThis & { daanPollRooms?: Map<string, string> };
const rooms = globalStore.daanPollRooms ??= new Map();

function response(data: object, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

function isId(input: unknown, format: RegExp): input is string {
  return typeof input === 'string' && format.test(input);
}

async function redis(command: (string | number)[]) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw Error('Poll storage is unavailable');
  const res = await fetch(url, {
    method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(5000),
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
  });
  const data = await res.json();
  if (!res.ok || data.error) throw Error('Poll storage is unavailable');
  return data.result;
}

function useRedis() {
  return Boolean(process.env.VERCEL || process.env.UPSTASH_REDIS_REST_URL || process.env.UPSTASH_REDIS_REST_TOKEN);
}

function roomKey(id: string) {
  return `daan:poll:${id}`;
}

async function readRoom(id: string): Promise<string | null> {
  return useRedis() ? await redis(['GET', roomKey(id)]) : rooms.get(id) ?? null;
}

async function saveRoom(id: string, room: Room, previous: string | null) {
  const json = JSON.stringify(room);
  if (useRedis()) {
    if (previous === null) return await redis(['SET', roomKey(id), json, 'EX', ttl, 'NX']) === 'OK';
    const compareAndSet = "if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end; redis.call('SET',KEYS[1],ARGV[2],'KEEPTTL'); return 1";
    return await redis(['EVAL', compareAndSet, 1, roomKey(id), previous, json]) === 1;
  }
  if (previous === null) {
    for (const [key, value] of rooms) {
      if ((JSON.parse(value) as Room).expires <= Date.now()) rooms.delete(key);
    }
    if (rooms.size >= maxLocalRooms || rooms.has(id)) return false;
  } else if (rooms.get(id) !== previous) {
    return false;
  }
  rooms.set(id, json);
  return true;
}

function countVotes(room: Room) {
  const counts: Record<string, number> = Object.fromEntries(room.candidates.map((id) => [id, 0]));
  Object.values(room.votes).forEach((id) => { counts[id]++; });
  return counts;
}

function publicRoom(room: Room) {
  return { candidates: room.candidates, counts: countVotes(room), draw: room.draw };
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get('room');
  if (!isId(id, roomId)) return response({ error: 'invalid' }, 400);
  try {
    const json = await readRoom(id);
    const room = json ? JSON.parse(json) as Room : null;
    return room && room.expires > Date.now() ? response(publicRoom(room)) : response({ error: 'missing' }, 404);
  } catch {
    return response({ error: 'storage' }, 503);
  }
}

export async function POST(request: Request) {
  const type = request.headers.get('content-type');
  if (!type?.startsWith('application/json')) return response({ error: 'invalid' }, 400);
  let body;
  try {
    const text = await request.text();
    if (text.length > 4096) return response({ error: 'invalid' }, 400);
    body = JSON.parse(text);
    if (!body || typeof body !== 'object') return response({ error: 'invalid' }, 400);
  } catch {
    return response({ error: 'invalid' }, 400);
  }
  try {
    if (body.action === 'create') {
      const ids = Array.isArray(body.candidates) ? [...new Set<unknown>(body.candidates)] : [];
      const candidates = ids.filter((value): value is string => typeof value === 'string' && venues.has(value));
      if (!candidates.length) return response({ error: 'noCandidates' }, 409);
      const id = randomBytes(12).toString('hex');
      const host = randomBytes(24).toString('hex');
      const room: Room = { host, expires: Date.now() + ttl * 1000, candidates, votes: {}, draw: null };
      if (!await saveRoom(id, room, null)) return response({ error: 'busy' }, 503);
      return response({ id, host, ...publicRoom(room) }, 201);
    }
    if (!isId(body.room, roomId)) return response({ error: 'invalid' }, 400);
    for (let attempt = 0; attempt < 5; attempt++) {
      const previous = await readRoom(body.room);
      if (!previous) return response({ error: 'missing' }, 404);
      const room = JSON.parse(previous) as Room;
      if (room.expires <= Date.now()) return response({ error: 'missing' }, 404);
      if (body.action === 'vote') {
        if (!isId(body.voter, secretId) || typeof body.venueId !== 'string' || !room.candidates.includes(body.venueId)) {
          return response({ error: 'invalid' }, 400);
        }
        if (room.draw) return response(publicRoom(room), 409);
        if (!room.votes[body.voter] && Object.keys(room.votes).length >= maxVoters) {
          return response({ error: 'full' }, 409);
        }
        room.votes[body.voter] = body.venueId;
      } else if (body.action === 'draw') {
        if (body.host !== room.host) return response({ error: 'forbidden' }, 403);
        if (room.draw) return response(publicRoom(room));
        const counts = countVotes(room);
        const max = Math.max(...Object.values(counts));
        if (!max) return response({ error: 'noVotes' }, 409);
        const tied = room.candidates.filter((id) => counts[id] === max);
        const venueId = tied[randomInt(tied.length)];
        const entries = [venueId];
        const others = tied.filter((id) => id !== venueId);
        while (others.length && entries.length < 6) {
          entries.push(others.splice(randomInt(others.length), 1)[0]);
        }
        const category = venues.get(venueId);
        if (!category) return response({ error: 'invalid' }, 400);
        room.draw = { category, venueId, entries };
      } else {
        return response({ error: 'invalid' }, 400);
      }
      if (await saveRoom(body.room, room, previous)) return response(publicRoom(room));
    }
    return response({ error: 'busy' }, 503);
  } catch {
    return response({ error: 'storage' }, 503);
  }
}
