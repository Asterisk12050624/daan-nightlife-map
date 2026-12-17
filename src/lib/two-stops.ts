import type { Venue } from '../data/venues';
import { DAAN_GRID_DETOUR_FACTOR, haversineKm } from './travel';

export type TwoStopMood = 'eatSing' | 'drinkEat';
type Point = { lat: number; lng: number };
const plans = {
  eatSing: { first: 'supper', second: 'ktv', stay: 45 },
  drinkEat: { first: 'bar', second: 'supper', stay: 60 },
} as const;
const weekdays = '日一二三四五六';

function clockMinutes(clock: string) {
  const [hour, minute] = clock.split(':').map(Number);
  return hour * 60 + minute;
}

function afterOpening(clock: string, opens: number) {
  const minute = clockMinutes(clock);
  return minute < opens ? minute + 1440 : minute;
}

function hours(venue: Venue, weekday: number) {
  const text = venue.hoursText;
  const closed = text.match(/週([日一二三四五六、]+)公休/);
  if (closed?.[1].includes(weekdays[weekday])) return null;
  if (venue.is24Hours || (text.includes('週末 24H') && (weekday === 0 || weekday === 6))) {
    return { opens: 0, closes: Infinity, lastOrder: Infinity };
  }
  const regular = text.match(/^(\d\d:\d\d)\s*[–—-]\s*(\d\d:\d\d)/);
  if (!regular) return null;

  const day = weekdays[weekday];
  const range = text.match(/(?:[（，])週?([日一二三四五六]+) (\d\d:\d\d)[–—-](\d\d:\d\d)/);
  const earlyOpen = text.match(/(?:[（，])週?([日一二三四五六]+) (\d\d:\d\d) 起/);
  const lateClose = text.match(/(?:[（，])週?([日一二三四五六]+)至 (\d\d:\d\d)/);
  const opens = clockMinutes(range?.[1].includes(day) ? range[2]
    : earlyOpen?.[1].includes(day) ? earlyOpen[2] : regular[1]);
  const closingClock = range?.[1].includes(day) ? range[3]
    : lateClose?.[1].includes(day) ? lateClose[2] : regular[2];
  const closes = afterOpening(closingClock, opens);
  const lastOrderClock = text.match(/最後點餐 (\d\d:\d\d)/)?.[1];
  const lastOrder = lastOrderClock ? afterOpening(lastOrderClock, opens) : closes;
  return { opens, closes, lastOrder };
}

function walkMinutes(from: Point, to: Point) {
  return Math.max(1, Math.ceil(haversineKm(from.lat, from.lng, to.lat, to.lng) * DAAN_GRID_DETOUR_FACTOR / 4.6 * 60));
}

export function nightWeekday(now = new Date()) {
  const taipei = new Date(now.getTime() + 8 * 3600000);
  return (taipei.getUTCDay() + (taipei.getUTCHours() < 5 ? 6 : 0)) % 7;
}

export function planTwoStops(venues: readonly Venue[], origin: Point, hour: number, mood: TwoStopMood, weekday: number) {
  const { first: firstCategory, second: secondCategory, stay } = plans[mood];
  const schedule = venues.map((venue) => ({ venue, hours: hours(venue, weekday) }));
  const firstStops = schedule.filter(({ venue }) => venue.category === firstCategory);
  const secondStops = schedule.filter(({ venue }) => venue.category === secondCategory);
  const options = firstStops.flatMap(({ venue: first, hours: firstHours }) => {
    if (!firstHours) return [];
    const initialWalk = walkMinutes(origin, first);
    const firstArrival = hour * 60 + initialWalk;
    if (firstArrival < firstHours.opens || firstArrival >= firstHours.lastOrder ||
      firstArrival + stay > firstHours.closes) return [];

    return secondStops.flatMap(({ venue: second, hours: secondHours }) => {
      if (!secondHours) return [];
      const between = walkMinutes(first, second);
      const secondArrival = firstArrival + stay + between;
      if (secondArrival < secondHours.opens || secondArrival >= Math.min(secondHours.closes, secondHours.lastOrder)) return [];
      return [{ first, second, initialWalk, between, firstArrival, secondArrival, stay }];
    });
  });
  const preferred = options.filter((opt) => opt.between <= 15);
  const candidates =
    preferred.length > 0
      ? preferred
      : options.filter((opt) => opt.between <= 25).length > 0
      ? options.filter((opt) => opt.between <= 25)
      : options;

  return (
    candidates.sort(
      (a, b) =>
        a.initialWalk + a.between - (b.initialWalk + b.between) ||
        a.between - b.between ||
        b.second.rating - a.second.rating ||
        b.first.rating - a.first.rating
    )[0] ?? null
  );
}

export function formatPlanTime(minutes: number) {
  const wrapped = minutes % 1440;
  return `${String(Math.floor(wrapped / 60)).padStart(2, '0')}:${String(wrapped % 60).padStart(2, '0')}`;
}
