/** Usual weekly consultation hours supplied by the clinic, Toronto time.
 * Sunday=0. End times are exclusive: the full 20-minute call must fit.
 */
export const CONSULTATION_MINUTES = 20;
export const WEEKLY_CONSULTATION_SHIFTS = {
  "ryann-simpson": { 1: [[1020, 1200]], 2: [[1020, 1200]], 3: [[1020, 1140]], 4: [[960, 1140]] },
  "meryem-ibrahim": { 0: [[540, 1020]], 2: [[540, 1020]] },
  "tim-kahtava": { 1: [[1110, 1170]], 2: [[600, 720]], 3: [[915, 975]], 6: [[795, 855]] },
  "dayong-quan": { 1: [[540, 1020]], 5: [[540, 1020]] },
  "salima-chehardine": { 1: [[540, 660]], 5: [[540, 660]] },
  // No usual hours on file: the site asks for a request and shows no times.
  "rachel-chen": {},
} as const;
export type ConsultationTherapist = keyof typeof WEEKLY_CONSULTATION_SHIFTS;
/** Everyone with consultation hours on file, however their calls are arranged. */
export const SCHEDULED_CONSULTATION_THERAPISTS = Object.keys(WEEKLY_CONSULTATION_SHIFTS) as ConsultationTherapist[];
/**
 * The clinic phones these therapists before any time is agreed, so nobody can
 * confirm a slot with them online. Their hours are shown as "usually
 * available" and the visitor sends a request instead.
 *
 * To let visitors book one of them instantly, take the name off this list.
 * That therapist must ALREADY have rows in public.consultation_weekly_shifts,
 * or the shared calendar fails for everyone.
 */
export const REQUEST_ONLY_THERAPISTS: readonly ConsultationTherapist[] = ["meryem-ibrahim", "salima-chehardine", "rachel-chen"];
export function isRequestOnlyTherapist(slug: string | null | undefined): boolean {
  return (REQUEST_ONLY_THERAPISTS as readonly string[]).includes(slug ?? "");
}
/** Therapists whose times can be confirmed online; the default calendar pool. */
export const ALL_CONSULTATION_THERAPISTS = SCHEDULED_CONSULTATION_THERAPISTS.filter((slug) => !isRequestOnlyTherapist(slug));
/** True when the clinic has supplied free-consultation hours for this therapist.
 * Therapists listed in the directory before their hours are added are left
 * out of flows that arrange a named consultation (such as the quiz). */
export function hasConsultationSchedule(slug: string): slug is ConsultationTherapist {
  return (SCHEDULED_CONSULTATION_THERAPISTS as readonly string[]).includes(slug);
}

export function consultationTimeMinutes(time: string): number | null {
  const match = /^(1[0-2]|[1-9]):([0-5][0-9]) (AM|PM)$/.exec(time);
  return match ? (Number(match[1]) % 12) * 60 + Number(match[2]) + (match[3] === "PM" ? 720 : 0) : null;
}
export function consultationTimeLabel(minutes: number): string {
  return `${Math.floor(minutes / 60) % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${minutes < 720 ? "AM" : "PM"}`;
}
export function consultationWeekday(isoDate: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return -1;
  const date = new Date(`${isoDate}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === isoDate ? date.getUTCDay() : -1;
}
export function therapistShifts(therapist: ConsultationTherapist, weekday: number): readonly (readonly [number, number])[] {
  const shifts: Partial<Record<number, readonly (readonly [number, number])[]>> = WEEKLY_CONSULTATION_SHIFTS[therapist];
  return shifts?.[weekday] || [];
}
export function scheduledConsultationMinutes(isoDate: string, pool: readonly ConsultationTherapist[] = ALL_CONSULTATION_THERAPISTS): number[] {
  const minutes = new Set<number>();
  for (const person of pool) for (const [start, end] of therapistShifts(person, consultationWeekday(isoDate))) {
    for (let time = start; time + CONSULTATION_MINUTES <= end; time += CONSULTATION_MINUTES) minutes.add(time);
  }
  return [...minutes].sort((a, b) => a - b);
}
export function eligibleConsultationTherapists(isoDate: string, time: string, pool: readonly ConsultationTherapist[] = ALL_CONSULTATION_THERAPISTS): ConsultationTherapist[] {
  const start = consultationTimeMinutes(time);
  if (start === null || !scheduledConsultationMinutes(isoDate, pool).includes(start)) return [];
  return pool.filter((person) => therapistShifts(person, consultationWeekday(isoDate)).some(([from, to]) => start >= from && start + CONSULTATION_MINUTES <= to));
}

export type UsualHours = { weekdays: number[]; from: string; to: string };
/** A therapist's usual hours, with days that share the same hours grouped. */
export function usualConsultationHours(slug: string): UsualHours[] {
  if (!hasConsultationSchedule(slug)) return [];
  const groups: UsualHours[] = [];
  for (let weekday = 0; weekday < 7; weekday += 1) for (const [start, end] of therapistShifts(slug, weekday)) {
    const from = consultationTimeLabel(start), to = consultationTimeLabel(end);
    const same = groups.find((group) => group.from === from && group.to === to);
    if (same) same.weekdays.push(weekday); else groups.push({ weekdays: [weekday], from, to });
  }
  return groups;
}
const WEEKDAY_PLURALS = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
/** For example "Sundays and Tuesdays, 9 AM to 5 PM". */
export function usualConsultationHoursText(slug: string): string {
  const short = (time: string) => time.replace(":00", "");
  return usualConsultationHours(slug).map(({ weekdays, from, to }) =>
    `${new Intl.ListFormat("en-CA", { type: "conjunction" }).format(weekdays.map((day) => WEEKDAY_PLURALS[day]))}, ${short(from)} to ${short(to)}`).join("; ");
}
