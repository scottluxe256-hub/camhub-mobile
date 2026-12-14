import type { Database } from '../../types/database';

export type CameraItem = Database['public']['Tables']['cameras']['Row'];

export type KatalogCategoryKey =
  | 'Semua Alat'
  | 'Kamera'
  | 'Lensa'
  | 'Aksesoris'
  | 'Paket Bundling';

export type CategoryTileKey = Exclude<KatalogCategoryKey, 'Semua Alat'>;

export interface CategoryTileConfig {
  key: CategoryTileKey;
  label: string;
}

export const CATEGORY_TILES: CategoryTileConfig[] = [
  { key: 'Kamera', label: 'Kamera' },
  { key: 'Lensa', label: 'Lensa' },
  { key: 'Aksesoris', label: 'Aksesoris' },
  { key: 'Paket Bundling', label: 'Paket' },
];

export function matchesCameraFilter(item: CameraItem, filter: string): boolean {
  if (filter === 'Semua Alat') return true;
  if (!item.tipe) return false;
  const t = item.tipe.toLowerCase();

  if (filter === 'Kamera') return t.includes('kamera');
  if (filter === 'Lensa') return t.includes('lensa');
  if (filter === 'Paket Bundling') {
    return t.includes('paket') || t.includes('bundling');
  }
  if (filter === 'Aksesoris') {
    return (
      t.includes('gimbal') ||
      t.includes('stabilizer') ||
      t.includes('mic') ||
      t.includes('audio') ||
      t.includes('tripod') ||
      t.includes('aksesoris') ||
      t.includes('lighting')
    );
  }
  return t.includes(filter.toLowerCase());
}

export function getCameraCategoryKey(item: CameraItem): CategoryTileKey {
  if (matchesCameraFilter(item, 'Paket Bundling')) return 'Paket Bundling';
  if (matchesCameraFilter(item, 'Lensa')) return 'Lensa';
  if (matchesCameraFilter(item, 'Aksesoris')) return 'Aksesoris';
  return 'Kamera';
}
