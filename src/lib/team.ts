// The people a visitor can call or message. Shown on the Contact page, in the
// footer and in the search-engine data. Change a number here and it changes everywhere.
export type Person = { name: string; role: string; phones: string[] };

export const TEAM: Person[] = [
  { name: 'Medwin Levay E', role: 'Founder', phones: ['+91 63792 80440', '+91 94878 97160'] },
  { name: 'Sandra', role: 'Manager', phones: ['+91 99436 70229'] },
  { name: 'Sugandhan', role: 'Manager', phones: ['+91 90256 04968'] },
];

/** Used when Admin → Site Settings has no number. */
export const MAIN_PHONE = TEAM[0].phones[0];
