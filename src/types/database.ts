export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'siswa' | 'admin';
export type CameraStatus = 'Tersedia' | 'Dipinjam' | 'Maintenance' | 'Rusak';
export type BorrowStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Returned'
  | 'Disetujui'
  | 'Ditolak'
  | 'Dikembalikan'
  | 'Terlambat';

export interface ProfileItem {
  id: string;
  nama_lengkap: string | null;
  nis: string | null;
  kelas: string | null;
  role: UserRole;
  admin_pin?: string | null;
  foto_url?: string | null;
  foto_public_id?: string | null;
  is_hold?: boolean | null;
  admin_note?: string | null;
  created_at?: string;
}

export interface CameraItem {
  id: string;
  nama_barang: string;
  tipe: string | null;
  kode_inventaris: string;
  kondisi: string | null;
  status: CameraStatus | string;
  stok: number;
  isi_paket: string[] | null;
  image_url: string | null;
  image_public_id: string | null;
  created_at: string;
}

export interface BorrowRequestItem {
  id: string;
  user_id: string;
  camera_id: string;
  tanggal_pinjam: string;
  jam_mulai: string;
  jam_selesai: string;
  rencana_kembali: string;
  tanggal_dikembalikan: string | null;
  alasan_pinjam: string;
  status_request: BorrowStatus | string;
  catatan_admin: string | null;
  notif_10m_sent?: boolean;
  notif_expired_sent?: boolean;
  notif_final_warning_sent?: boolean;
  created_at: string;
  profiles?: Pick<
    ProfileItem,
    'nama_lengkap' | 'nis' | 'kelas' | 'foto_url' | 'foto_public_id'
  > | null;
  cameras?: Pick<
    CameraItem,
    'nama_barang' | 'kode_inventaris' | 'tipe' | 'image_url' | 'image_public_id'
  > | null;
}

export interface FeedbackItem {
  id: string;
  user_id: string;
  pesan: string;
  created_at: string;
  profiles?: Pick<
    ProfileItem,
    'nama_lengkap' | 'kelas' | 'foto_url' | 'foto_public_id'
  > | null;
}

export interface StudioSettingItem {
  id: number;
  jam_buka: string;
  jam_tutup: string;
  istirahat_mulai: string;
  istirahat_selesai: string;
  tutup_sementara_tanggal: string | null;
  alasan_tutup: string | null;
  updated_at: string;
  updated_by: string | null;
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileItem;
        Insert: Partial<ProfileItem> & { id: string };
        Update: Partial<ProfileItem>;
        Relationships: [];
      };
      cameras: {
        Row: CameraItem;
        Insert: Partial<CameraItem> & {
          nama_barang: string;
          kode_inventaris: string;
        };
        Update: Partial<CameraItem>;
        Relationships: [];
      };
      borrow_requests: {
        Row: BorrowRequestItem;
        Insert: Partial<BorrowRequestItem> & {
          user_id: string;
          camera_id: string;
          tanggal_pinjam: string;
          jam_mulai: string;
          jam_selesai: string;
          rencana_kembali: string;
          alasan_pinjam: string;
        };
        Update: Partial<BorrowRequestItem>;
        Relationships: [];
      };
      feedbacks: {
        Row: FeedbackItem;
        Insert: Partial<FeedbackItem> & { user_id: string; pesan: string };
        Update: Partial<FeedbackItem>;
        Relationships: [];
      };
      studio_settings: {
        Row: StudioSettingItem;
        Insert: Partial<StudioSettingItem>;
        Update: Partial<StudioSettingItem>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}
