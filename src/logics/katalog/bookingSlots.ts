export interface StudioSettings {
  jam_buka: string;
  jam_tutup: string;
  istirahat_mulai: string;
  istirahat_selesai: string;
}

export interface TimeInterval {
  start: number;
  end: number;
}

export interface TimelineSlot {
  start: string;
  end: string;
  startMins: number;
  endMins: number;
  type: 'free' | 'booked' | 'break';
}

export interface StudioBounds {
  openMins: number;
  closeMins: number;
  breakStartMins: number;
  breakEndMins: number;
  openHour: number;
  closeHour: number;
}

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  jam_buka: '07:00:00',
  jam_tutup: '15:00:00',
  istirahat_mulai: '12:00:00',
  istirahat_selesai: '13:00:00',
};

export const MINUTES_LIST = ['00', '15', '30', '45'] as const;

export function timeToMins(timeStr: string): number {
  const [hStr = '0', mStr = '0'] = timeStr.split(':');
  return Number(hStr) * 60 + Number(mStr);
}

export function minsToTime(totalMins: number): string {
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatLocalDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateLabel(date: Date): string {
  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });
}

export function parseStudioBounds(settings: StudioSettings): StudioBounds {
  const openMins = timeToMins(settings.jam_buka.slice(0, 5));
  const closeMins = timeToMins(settings.jam_tutup.slice(0, 5));
  const breakStartMins = timeToMins(settings.istirahat_mulai.slice(0, 5));
  const breakEndMins = timeToMins(settings.istirahat_selesai.slice(0, 5));

  return {
    openMins,
    closeMins,
    breakStartMins,
    breakEndMins,
    openHour: Math.floor(openMins / 60),
    closeHour: Math.floor(closeMins / 60),
  };
}

export function getAvailableWeekdays(
  bounds: StudioBounds,
  count: number = 5
): Date[] {
  const result: Date[] = [];
  const now = new Date();
  const nowMins = now.getHours() * 60 + now.getMinutes();

  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  for (let i = 0; i < 21 && result.length < count; i++) {
    const dayOfWeek = cursor.getDay();
    const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
    const isToday = i === 0;
    const stillOpenToday = !isToday || nowMins < bounds.closeMins - 15;

    if (isWeekday && stillOpenToday) {
      result.push(new Date(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return result;
}

export function getStartHoursList(bounds: StudioBounds): string[] {
  const hours: string[] = [];
  for (let h = bounds.openHour; h <= bounds.closeHour; h++) {
    hours.push(String(h).padStart(2, '0'));
  }
  return hours;
}

export function getEndHoursList(bounds: StudioBounds): string[] {
  const hours: string[] = [];
  for (let h = bounds.openHour; h <= bounds.closeHour; h++) {
    hours.push(String(h).padStart(2, '0'));
  }
  return hours;
}

function getTodayCutoffMins(selectedDateStr: string): number | null {
  const todayISO = formatLocalDateISO(new Date());
  if (selectedDateStr !== todayISO) return null;
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

function isInBreak(mins: number, bounds: StudioBounds): boolean {
  return mins >= bounds.breakStartMins && mins < bounds.breakEndMins;
}

function isInBooked(mins: number, booked: TimeInterval[]): boolean {
  return booked.some((b) => mins >= b.start && mins < b.end);
}

export function isStartMinuteDisabled(
  hourStr: string,
  minStr: string,
  selectedDateStr: string,
  booked: TimeInterval[],
  bounds: StudioBounds
): boolean {
  if (!selectedDateStr || !hourStr || !minStr) return true;
  const mins = Number(hourStr) * 60 + Number(minStr);
  const cutoff = getTodayCutoffMins(selectedDateStr);

  if (mins < bounds.openMins || mins >= bounds.closeMins) return true;
  if (cutoff !== null && mins <= cutoff) return true;
  if (isInBreak(mins, bounds)) return true;
  if (isInBooked(mins, booked)) return true;
  return false;
}

export function isStartHourDisabled(
  hourStr: string,
  selectedDateStr: string,
  booked: TimeInterval[],
  bounds: StudioBounds
): boolean {
  return MINUTES_LIST.every((m) =>
    isStartMinuteDisabled(hourStr, m, selectedDateStr, booked, bounds)
  );
}

export function isEndMinuteDisabled(
  hourStr: string,
  minStr: string,
  startMins: number | null,
  selectedDateStr: string,
  booked: TimeInterval[],
  bounds: StudioBounds
): boolean {
  if (!selectedDateStr || !hourStr || !minStr || startMins === null) return true;
  const endMins = Number(hourStr) * 60 + Number(minStr);

  if (endMins <= startMins || endMins > bounds.closeMins) return true;
  if (startMins < bounds.breakEndMins && endMins > bounds.breakStartMins) {
    return true;
  }
  if (booked.some((b) => startMins < b.end && endMins > b.start)) {
    return true;
  }
  return false;
}

export function isEndHourDisabled(
  hourStr: string,
  startMins: number | null,
  selectedDateStr: string,
  booked: TimeInterval[],
  bounds: StudioBounds
): boolean {
  return MINUTES_LIST.every((m) =>
    isEndMinuteDisabled(hourStr, m, startMins, selectedDateStr, booked, bounds)
  );
}

export function getFirstAvailableStartMinute(
  hourStr: string,
  selectedDateStr: string,
  booked: TimeInterval[],
  bounds: StudioBounds
): string {
  const found = MINUTES_LIST.find(
    (m) => !isStartMinuteDisabled(hourStr, m, selectedDateStr, booked, bounds)
  );
  return found ?? '';
}

export function getFirstAvailableEndMinute(
  hourStr: string,
  startMins: number | null,
  selectedDateStr: string,
  booked: TimeInterval[],
  bounds: StudioBounds
): string {
  const found = MINUTES_LIST.find(
    (m) =>
      !isEndMinuteDisabled(hourStr, m, startMins, selectedDateStr, booked, bounds)
  );
  return found ?? '';
}

export function buildVisualTimeline(
  booked: TimeInterval[],
  bounds: StudioBounds
): TimelineSlot[] {
  const rawSlots: TimelineSlot[] = [];

  for (let t = bounds.openMins; t < bounds.closeMins; t += 15) {
    const end = Math.min(t + 15, bounds.closeMins);
    let type: TimelineSlot['type'] = 'free';

    if (t >= bounds.breakStartMins && t < bounds.breakEndMins) {
      type = 'break';
    } else if (booked.some((b) => t < b.end && end > b.start)) {
      type = 'booked';
    }

    const last = rawSlots[rawSlots.length - 1];
    if (last && last.type === type && last.endMins === t) {
      last.endMins = end;
      last.end = minsToTime(end);
    } else {
      rawSlots.push({
        start: minsToTime(t),
        end: minsToTime(end),
        startMins: t,
        endMins: end,
        type,
      });
    }
  }

  return rawSlots;
}
