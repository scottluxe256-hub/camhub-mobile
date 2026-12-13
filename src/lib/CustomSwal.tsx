import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { AlertCircle, AlertTriangle, Check, Info } from 'lucide-react-native';

export type AlertIconType = 'success' | 'error' | 'warning' | 'info';

export interface SwalOptions {
  icon?: AlertIconType;
  title?: string;
  text?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  showCancelButton?: boolean;
  showConfirmButton?: boolean;
  timer?: number;
  isFeedbackStyle?: boolean;
}

export interface ToastOptions {
  icon?: AlertIconType;
  title: string;
  timer?: number;
}

interface ActiveModalState extends SwalOptions {
  resolve: (result: { isConfirmed: boolean }) => void;
}

interface ActiveToastState extends ToastOptions {
  id: number;
}

type ModalListener = (modal: ActiveModalState | null) => void;
type ToastListener = (toast: ActiveToastState | null) => void;

let modalListener: ModalListener | null = null;
let toastListener: ToastListener | null = null;

export const CustomSwal = {
  fire(options: SwalOptions): Promise<{ isConfirmed: boolean }> {
    return new Promise((resolve) => {
      if (modalListener) {
        modalListener({
          confirmButtonText: 'Oke',
          cancelButtonText: 'Batal',
          showConfirmButton: true,
          showCancelButton: false,
          ...options,
          resolve,
        });
      } else {
        resolve({ isConfirmed: false });
      }
    });
  },
};

export const Toast = {
  fire(options: ToastOptions) {
    if (toastListener) {
      toastListener({
        icon: 'success',
        timer: 3000,
        ...options,
        id: Date.now(),
      });
    }
  },
};

export function showFeedbackAlert(
  title = 'Aspirasi Diterima! 🎉',
  message = 'Terima kasih banyak! Masukanmu bakal langsung ditinjau oleh tim operator lab multimedia.'
) {
  return CustomSwal.fire({
    icon: 'success',
    title,
    text: message,
    confirmButtonText: 'Mantap!',
    isFeedbackStyle: true,
  });
}

function StatusBadge({ icon = 'info', large = false }: { icon?: AlertIconType; large?: boolean }) {
  const size = large ? 76 : 60;
  const iconSize = large ? 36 : 28;

  const palette = {
    success: { bg: '#FFF7ED', border: '#F97316', color: '#EA580C' },
    error: { bg: '#FEF2F2', border: '#EF4444', color: '#DC2626' },
    warning: { bg: '#FFFBEB', border: '#F59E0B', color: '#D97706' },
    info: { bg: '#EFF6FF', border: '#3B82F6', color: '#2563EB' },
  }[icon];

  return (
    <View
      style={[
        styles.badgeCircle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
      ]}
    >
      {icon === 'success' && <Check size={iconSize} color={palette.color} strokeWidth={2.6} />}
      {icon === 'error' && <AlertCircle size={iconSize} color={palette.color} strokeWidth={2.4} />}
      {icon === 'warning' && <AlertTriangle size={iconSize} color={palette.color} strokeWidth={2.4} />}
      {icon === 'info' && <Info size={iconSize} color={palette.color} strokeWidth={2.4} />}
    </View>
  );
}

export function CamHubAlertHost() {
  const [modal, setModal] = useState<ActiveModalState | null>(null);
  const [toast, setToast] = useState<ActiveToastState | null>(null);

  const modalScale = useSharedValue(0.92);
  const modalOpacity = useSharedValue(0);

  const toastY = useSharedValue(-90);
  const toastOpacity = useSharedValue(0);
  const progressWidth = useSharedValue(100);

  useEffect(() => {
    modalListener = (nextModal) => setModal(nextModal);
    toastListener = (nextToast) => setToast(nextToast);
    return () => {
      modalListener = null;
      toastListener = null;
    };
  }, []);

  // Animasi CustomSwal
  useEffect(() => {
    if (!modal) return;
    modalScale.value = 0.92;
    modalOpacity.value = 0;
    modalScale.value = withSpring(1, { damping: 18, stiffness: 260 });
    modalOpacity.value = withTiming(1, { duration: 200 });

    if (modal.timer && modal.timer > 0) {
      const t = setTimeout(() => {
        closeModal(true);
      }, modal.timer);
      return () => clearTimeout(t);
    }
  }, [modal]);

  // Animasi Toast Atas-Tengah
  useEffect(() => {
    if (!toast) return;
    const duration = toast.timer ?? 3000;
    toastY.value = -90;
    toastOpacity.value = 0;
    progressWidth.value = 100;

    toastY.value = withSpring(0, { damping: 18, stiffness: 220 });
    toastOpacity.value = withTiming(1, { duration: 220 });
    progressWidth.value = withTiming(0, { duration });

    const hideTimer = setTimeout(() => {
      toastY.value = withTiming(-90, { duration: 220 });
      toastOpacity.value = withTiming(0, { duration: 200 });
      setTimeout(() => setToast(null), 230);
    }, duration);

    return () => clearTimeout(hideTimer);
  }, [toast]);

  const closeModal = (isConfirmed: boolean) => {
    if (!modal) return;
    const current = modal;
    setModal(null);
    current.resolve({ isConfirmed });
  };

  const modalCardStyle = useAnimatedStyle(() => ({
    opacity: modalOpacity.value,
    transform: [{ scale: modalScale.value }],
  }));

  const toastCardStyle = useAnimatedStyle(() => ({
    opacity: toastOpacity.value,
    transform: [{ translateY: toastY.value }],
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  return (
    <>
      {/* TOAST TOP-CENTER */}
      {toast && (
        <View pointerEvents="box-none" style={styles.toastWrapper}>
          <Animated.View style={[styles.toastBox, toastCardStyle]}>
            <View style={styles.toastRow}>
              <StatusBadge icon={toast.icon} />
              <Text style={styles.toastText} numberOfLines={2}>
                {toast.title}
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressFill, progressStyle]} />
            </View>
          </Animated.View>
        </View>
      )}

      {/* CUSTOM SWAL LIGHT THEME */}
      <Modal
        visible={Boolean(modal)}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => closeModal(false)}
      >
        <View style={styles.backdrop}>
          {modal && (
            <Animated.View style={[styles.modalCard, modalCardStyle]}>
              <StatusBadge
                icon={modal.icon}
                large={Boolean(modal.isFeedbackStyle)}
              />

              {modal.title ? (
                <Text style={styles.modalTitle}>{modal.title}</Text>
              ) : null}

              {modal.text ? (
                <Text style={styles.modalDesc}>{modal.text}</Text>
              ) : null}

              {modal.showConfirmButton !== false && (
                <View style={styles.buttonRow}>
                  {modal.showCancelButton && (
                    <Pressable
                      onPress={() => closeModal(false)}
                      style={({ pressed }) => [
                        styles.cancelBtn,
                        pressed && styles.btnPressed,
                      ]}
                    >
                      <Text style={styles.cancelBtnText}>
                        {modal.cancelButtonText || 'Batal'}
                      </Text>
                    </Pressable>
                  )}

                  <Pressable
                    onPress={() => closeModal(true)}
                    style={({ pressed }) => [
                      styles.confirmBtn,
                      pressed && styles.btnPressed,
                    ]}
                  >
                    <Text style={styles.confirmBtnText}>
                      {modal.confirmButtonText || 'Oke'}
                    </Text>
                  </Pressable>
                </View>
              )}
            </Animated.View>
          )}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  toastWrapper: {
    position: 'absolute',
    top: 48,
    left: 16,
    right: 16,
    zIndex: 9999,
    alignItems: 'center',
  },
  toastBox: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F5F5F4',
    overflow: 'hidden',
    elevation: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  toastRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  toastText: {
    flex: 1,
    color: '#1C1917',
    fontSize: 13,
    fontWeight: '700',
  },
  progressTrack: {
    height: 3,
    width: '100%',
    backgroundColor: '#F5F5F4',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#EA580C',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.62)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#F5F5F4',
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 24,
    alignItems: 'center',
    elevation: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
  },
  badgeCircle: {
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    marginTop: 16,
    fontSize: 20,
    fontWeight: '900',
    color: '#1C1917',
    textAlign: 'center',
  },
  modalDesc: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: '500',
    color: '#78716C',
    textAlign: 'center',
    lineHeight: 19,
  },
  buttonRow: {
    marginTop: 22,
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  confirmBtn: {
    flex: 1,
    backgroundColor: '#EA580C',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#FAFAF9',
    borderWidth: 1,
    borderColor: '#E7E5E4',
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    color: '#57534E',
    fontSize: 13,
    fontWeight: '700',
  },
  btnPressed: {
    transform: [{ scale: 0.96 }],
    opacity: 0.9,
  },
});
