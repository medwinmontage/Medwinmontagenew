import 'server-only';
import type { PlaceGroup } from '@/components/site/PlaceFinder';
import { INDIA_STATES, INDIA_TERRITORIES, KL_DISTRICTS, TN_DISTRICTS } from '@/content/places';
import { COUNTRY_GROUPS } from '@/content/countries';

const OPEN = 9 * 60, CLOSE = 19 * 60, INDIA = 330; // our day, 9 am to 7 pm, in India (UTC+5:30)

/** Countries with more than one time zone: say which city the hours are for. */
const SEVERAL_ZONES: Record<string, string> = { 'United States': 'New York', Canada: 'Toronto', Australia: 'Sydney', Russia: 'Moscow', Brazil: 'São Paulo', Mexico: 'Mexico City', Indonesia: 'Jakarta', Mongolia: 'Ulaanbaatar', 'DR Congo': 'Kinshasa', 'New Zealand': 'Auckland', Chile: 'Santiago', Micronesia: 'Pohnpei', Kiribati: 'Tarawa', 'Papua New Guinea': 'Port Moresby', Spain: 'Madrid', Portugal: 'Lisbon', Ecuador: 'Guayaquil' };

/** Minutes a time zone is ahead of UTC right now, so daylight saving is always right. */
function offset(timeZone: string, now: Date): number {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(now).map((x) => [x.type, Number(x.value)]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - now.getTime()) / 60000);
}
function clock(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440, h = Math.floor(m / 60);
  return `${h % 12 || 12}${m % 60 ? `:${String(m % 60).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`;
}

export type PlaceList = { title: string; text: string; label: string; placeholder: string; groups: PlaceGroup[]; areas: { type: string; names: string[] } };

/** The full list of districts, states or countries for a location page, or null if it has none. */
export function placeList(slug: string): PlaceList | null {
  if (slug === 'tamil-nadu') return {
    title: 'Find your district', label: 'District or town', placeholder: 'Karur, Hosur, Nagercoil',
    text: 'All 38 districts, with some of the towns in each.',
    groups: [
      { title: 'Close to Thanjavur', text: 'A same-day shoot is usually possible here.', rows: TN_DISTRICTS.filter((d) => d.near).map((d) => ({ name: d.name, detail: d.towns })) },
      { title: 'Across Tamil Nadu', text: 'Shoots are planned in advance. Online work can start any day.', rows: TN_DISTRICTS.filter((d) => !d.near).map((d) => ({ name: d.name, detail: d.towns })) },
    ],
    areas: { type: 'AdministrativeArea', names: TN_DISTRICTS.map((d) => `${d.name} district, Tamil Nadu`) },
  };
  if (slug === 'kerala') return {
    title: 'Find your district', label: 'District or town', placeholder: 'Kochi, Munnar, Thrissur',
    text: 'All 14 districts of Kerala. Online work can start any day, and shoots are planned on request.',
    groups: [{ title: 'Districts of Kerala', rows: KL_DISTRICTS.map((d) => ({ name: d.name, detail: d.towns })) }],
    areas: { type: 'AdministrativeArea', names: KL_DISTRICTS.map((d) => `${d.name} district, Kerala`) },
  };
  if (slug === 'india') {
    const rows = (list: typeof INDIA_STATES) => list.map(([name, capital, languages]) => ({ name, detail: `Capital: ${capital}`, note: languages }));
    return {
      title: 'Find your state', label: 'State, capital or union territory', placeholder: 'Karnataka, Delhi, Puducherry',
      text: 'We write in Tamil and English. For the other languages shown, you give us the text and approve the final words, and we do the editing and design.',
      groups: [{ title: 'States', rows: rows(INDIA_STATES) }, { title: 'Union territories', rows: rows(INDIA_TERRITORIES) }],
      areas: { type: 'State', names: [...INDIA_STATES, ...INDIA_TERRITORIES].map(([n]) => n) },
    };
  }
  if (slug === 'worldwide') {
    const now = new Date(Math.floor(Date.now() / 60000) * 60000); // whole minutes, so no offset is rounded wrongly
    return {
      title: 'When to call us from your country', label: 'Country or region', placeholder: 'Singapore, UAE, Canada',
      text: 'We answer calls from 9 am to 7 pm in India, Monday to Saturday. This shows those hours on your clock today. WhatsApp messages are welcome at any time.',
      groups: COUNTRY_GROUPS.map((g) => ({
        title: g.region,
        rows: g.countries.map(([name, tz]) => {
          const shift = offset(tz, now) - INDIA;
          const m = Math.abs(shift), size = [m >= 60 && `${Math.floor(m / 60)} h`, m % 60 && `${m % 60} min`].filter(Boolean).join(' ');
          const city = SEVERAL_ZONES[name];
          return { name, detail: `Call ${clock(OPEN + shift)} to ${clock(CLOSE + shift)}${city ? `, ${city} time` : ''}`, note: shift === 0 ? 'Same time as India' : `${size} ${shift > 0 ? 'ahead of' : 'behind'} India` };
        }),
      })),
      areas: { type: 'Country', names: COUNTRY_GROUPS.flatMap((g) => g.countries.map(([n]) => n)) },
    };
  }
  return null;
}
