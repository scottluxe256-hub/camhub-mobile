import { supabase } from '../../lib/supabase';
import type {
  BorrowRequestItem,
  CameraItem,
  ProfileItem,
} from '../../types/database';

export interface OverdueGearInfo {
  requestId: string;
  gearName: string;
  gearCode: string;
  dueTime: string;
}

export interface StudentClearanceResult {
  canBorrow: boolean;
  isManualHold: boolean;
  hasOverdueGear: boolean;
  adminNote: string;
  overdueGears: OverdueGearInfo[];
  blockReason: string | null;
}

function parseTimestamp(raw?: string | null): Date | null {
  if (!raw || typeof raw !== 'string') return null;
  const normalized = raw.includes('T') ? raw : raw.replace(' ', 'T');
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function resolveDueDate(row: BorrowRequestItem): Date | null {
  const direct = parseTimestamp(row.rencana_kembali);
  if (direct) return direct;
  if (row.tanggal_pinjam && row.jam_selesai) {
    return parseTimestamp(
      `${row.tanggal_pinjam}T${String(row.jam_selesai).slice(0, 5)}:00`
    );
  }
  return null;
}

export function evaluateMobileStudentClearance(
  profile: ProfileItem | null | undefined,
  activeRequests: BorrowRequestItem[],
  cameraMap?: Map<string, Pick<CameraItem, 'id' | 'nama_barang' | 'kode_inventaris'>>,
  nowMs: number = Date.now()
): StudentClearanceResult {
  const isManualHold = Boolean(profile?.is_hold);
  const adminNote = (profile?.admin_note ?? '').trim();
  const overdueGears: OverdueGearInfo[] = [];

  for (const req of activeRequests) {
    const dueDate = resolveDueDate(req);
    const isOverdue = Boolean(dueDate && nowMs - dueDate.getTime() > 60_000);
    if (!isOverdue) continue;

    const cam = req.cameras ?? cameraMap?.get(req.camera_id);
    overdueGears.push({
      requestId: req.id,
      gearName: cam?.nama_barang || 'Unit Inventaris Studio',
      gearCode: cam?.kode_inventaris || 'GEAR',
      dueTime: String(req.jam_selesai || '--:--').slice(0, 5),
    });
  }

  const hasOverdueGear = overdueGears.length > 0;

  let blockReason: string | null = null;
  if (isManualHold) {
    blockReason = adminNote
      ? `Akun ditangguhkan oleh admin: ${adminNote}`
      : 'Akun kamu sedang ditangguhkan sementara oleh petugas studio. Silakan konfirmasi ke lab sebelum meminjam alat.';
  } else if (hasOverdueGear) {
    const gearList = overdueGears
      .map((g) => `[${g.gearCode}] ${g.gearName} (batas ${g.dueTime})`)
      .join(', ');
    blockReason = `Peminjaman terkunci karena masih ada unit terlambat dikembalikan: ${gearList}.`;
  }

  return {
    canBorrow: !isManualHold && !hasOverdueGear,
    isManualHold,
    hasOverdueGear,
    adminNote,
    overdueGears,
    blockReason,
  };
}

export async function fetchAndEvaluateStudentClearance(
  userId: string
): Promise<{
  profile: ProfileItem | null;
  clearance: StudentClearanceResult;
}> {
  const [profRes, reqRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase
      .from('borrow_requests')
      .select('*, cameras(id, nama_barang, kode_inventaris)')
      .eq('user_id', userId)
      .in('status_request', ['Approved', 'Disetujui']),
  ]);

  const profile = (profRes.data as ProfileItem | null) ?? null;
  const activeReqs = (reqRes.data as BorrowRequestItem[]) ?? [];
  const clearance = evaluateMobileStudentClearance(profile, activeReqs);

  return { profile, clearance };
}
