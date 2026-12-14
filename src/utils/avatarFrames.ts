export type AvatarFrameId = string;

export interface AvatarFrameConfig {
  id: AvatarFrameId;
  label: string;
  colors: string[];
  isAnimated: boolean;
}

export const DEFAULT_AVATAR_FRAME: AvatarFrameId = 'camhub-sunset';

export const AVATAR_FRAMES: AvatarFrameConfig[] = [
  {
    id: 'camhub-sunset',
    label: 'CamHub Sunset',
    colors: ['#EA580C', '#F59E0B', '#FDE047'],
    isAnimated: false,
  },
  {
    id: 'camhub-spin',
    label: 'Solar Orbit',
    colors: ['#F26500', '#FB923C', '#FFFFFF'],
    isAnimated: true,
  },
  {
    id: 'clean-silver',
    label: 'Silver Matte',
    colors: ['#E7E5E4', '#A8A29E'],
    isAnimated: false,
  },
  {
    id: 'cyber-ocean',
    label: 'Cyber Ocean',
    colors: ['#0284C7', '#38BDF8', '#A5F3FC'],
    isAnimated: true,
  },
  {
    id: 'emerald-pulse',
    label: 'Emerald Studio',
    colors: ['#059669', '#34D399', '#A7F3D0'],
    isAnimated: false,
  },
];

export function serializeCustomFrame(
  colors: string[],
  isAnimated: boolean
): AvatarFrameId {
  const cleanColors = colors
    .slice(0, 3)
    .map((c) => (c.startsWith('#') ? c.toUpperCase() : `#${c.toUpperCase()}`));
  const mode = cleanColors.length > 1 && isAnimated ? 'spin' : 'static';
  return `custom:${cleanColors.join(',')}:${mode}`;
}

export function getAvatarFrame(frameId?: AvatarFrameId | null): AvatarFrameConfig {
  if (!frameId) return AVATAR_FRAMES[0];

  const preset = AVATAR_FRAMES.find((f) => f.id === frameId);
  if (preset) return preset;

  if (frameId.startsWith('custom:')) {
    const parts = frameId.split(':');
    const rawColors = (parts[1] || '#EA580C')
      .split(',')
      .map((c) => c.trim())
      .filter((c) => /^#[0-9A-Fa-f]{6}$/.test(c));

    const colors = rawColors.length > 0 ? rawColors.slice(0, 3) : ['#EA580C'];
    const isAnimated = colors.length > 1 && parts[2] === 'spin';

    return {
      id: frameId,
      label: isAnimated
        ? `Custom ${colors.length} Warna • Gerak`
        : colors.length > 1
          ? `Custom ${colors.length} Warna`
          : 'Custom Solid',
      colors,
      isAnimated,
    };
  }

  return AVATAR_FRAMES[0];
}

// Pub-sub ringan agar ikon avatar pojok kanan atas langsung ikut berubah saat bingkai disimpan
type FrameListener = (frameId: AvatarFrameId) => void;
const frameListeners = new Set<FrameListener>();

export function emitAvatarFrameChanged(frameId: AvatarFrameId) {
  frameListeners.forEach((fn) => fn(frameId));
}

export function subscribeAvatarFrameChanged(listener: FrameListener) {
  frameListeners.add(listener);
  return () => {
    frameListeners.delete(listener);
  };
}
