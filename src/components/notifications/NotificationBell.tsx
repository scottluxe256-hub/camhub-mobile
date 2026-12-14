import React, { useEffect } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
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
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  Clock,
  ShieldAlert,
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import {
  useNotificationBell,
  type TimeReminderItem,
} from '../../logics/notifications/useNotificationBell';

interface NotificationBellProps {
  userId: string | null;
  userEmail: string | null;
  isDark?: boolean;
  onRequireAuth?: () => void;
  onBeforeOpen?: () => void;
  onNotificationClick?: () => void;
}

export default function NotificationBell({
  userId,
  userEmail,
  isDark: isDarkProp,
  onRequireAuth,
  onBeforeOpen,
  onNotificationClick,
}: NotificationBellProps) {
  const theme = useTheme();
  const isDark = isDarkProp ?? theme.isDark;

  const {
    isNotifOpen,
    notifications,
    readKeys,
    unreadCount,
    handleBellClick,
    handleMarkAllAsRead,
    handleItemClick,
    closeDropdown,
  } = useNotificationBell({
    userId,
    userEmail,
    onRequireAuth,
    onBeforeOpen,
    onNotificationClick,
  });

  const panelOpacity = useSharedValue(0);
  const panelTranslateY = useSharedValue(-10);
  const panelScale = useSharedValue(0.96);

  useEffect(() => {
    if (isNotifOpen) {
      panelOpacity.value = withTiming(1, { duration: 180 });
      panelTranslateY.value = withSpring(0, { damping: 20, stiffness: 260 });
      panelScale.value = withSpring(1, { damping: 20, stiffness: 260 });
    } else {
      panelOpacity.value = 0;
      panelTranslateY.value = -10;
      panelScale.value = 0.96;
    }
  }, [isNotifOpen]);

  const dropdownAnimStyle = useAnimatedStyle(() => ({
    opacity: panelOpacity.value,
    transform: [
      { translateY: panelTranslateY.value },
      { scale: panelScale.value },
    ],
  }));

  const hasUnread = Boolean(userEmail) && unreadCount > 0;

  const renderSeverityIcon = (
    severity: TimeReminderItem['severity'],
    isUnread: boolean
  ) => {
    if (!isUnread) {
      return (
        <View
          style={[
            styles.itemIconBox,
            isDark
              ? { backgroundColor: '#1C1917', borderColor: '#292524' }
              : { backgroundColor: '#F5F5F4', borderColor: '#E7E5E4' },
          ]}
        >
          {severity === 'overdue' ? (
            <ShieldAlert size={16} color={isDark ? '#78716C' : '#A8A29E'} />
          ) : severity === 'expired' ? (
            <AlertTriangle size={16} color={isDark ? '#78716C' : '#A8A29E'} />
          ) : (
            <Clock size={16} color={isDark ? '#78716C' : '#A8A29E'} />
          )}
        </View>
      );
    }

    if (severity === 'overdue') {
      return (
        <View
          style={[
            styles.itemIconBox,
            isDark
              ? {
                  backgroundColor: 'rgba(239, 68, 68, 0.15)',
                  borderColor: 'rgba(239, 68, 68, 0.28)',
                }
              : { backgroundColor: '#FEE2E2', borderColor: '#FECACA' },
          ]}
        >
          <ShieldAlert size={16} color={isDark ? '#F87171' : '#DC2626'} />
        </View>
      );
    }

    if (severity === 'expired') {
      return (
        <View
          style={[
            styles.itemIconBox,
            isDark
              ? {
                  backgroundColor: 'rgba(249, 115, 22, 0.15)',
                  borderColor: 'rgba(249, 115, 22, 0.28)',
                }
              : { backgroundColor: '#FFEDD5', borderColor: '#FED7AA' },
          ]}
        >
          <AlertTriangle size={16} color={isDark ? '#FB923C' : '#EA580C'} />
        </View>
      );
    }

    return (
      <View
        style={[
          styles.itemIconBox,
          isDark
            ? {
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                borderColor: 'rgba(245, 158, 11, 0.28)',
              }
            : { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' },
        ]}
      >
        <Clock size={16} color={isDark ? '#FBBF24' : '#D97706'} />
      </View>
    );
  };

  return (
    <>
      <Pressable
        onPress={handleBellClick}
        hitSlop={8}
        accessibilityLabel="Pengingat Waktu"
        style={({ pressed }) => [
          styles.bellBtn,
          isDark
            ? hasUnread
              ? styles.bellBtnDarkActive
              : styles.bellBtnDarkIdle
            : hasUnread
              ? styles.bellBtnLightActive
              : styles.bellBtnLightIdle,
          pressed && styles.btnPressed,
        ]}
      >
        <Bell
          size={17}
          color={
            isDark
              ? hasUnread
                ? '#FB923C'
                : '#E7E5E4'
              : hasUnread
                ? '#EA580C'
                : '#292524'
          }
          strokeWidth={2.1}
        />

        {hasUnread && (
          <View
            style={[
              styles.badgePill,
              { borderColor: isDark ? '#141110' : '#FFFFFF' },
            ]}
          >
            <Text style={styles.badgeText}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </Text>
          </View>
        )}
      </Pressable>

      <Modal
        visible={isNotifOpen && Boolean(userEmail)}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeDropdown}
      >
        <Pressable
          style={[
            styles.modalBackdrop,
            {
              backgroundColor: isDark
                ? 'rgba(0, 0, 0, 0.45)'
                : 'rgba(15, 23, 42, 0.18)',
            },
          ]}
          onPress={closeDropdown}
        >
          <Animated.View
            style={[
              styles.dropdownCard,
              isDark ? styles.dropdownCardDark : styles.dropdownCardLight,
              dropdownAnimStyle,
            ]}
          >
            <Pressable onPress={(e) => e.stopPropagation()}>
              <View
                style={[
                  styles.dropdownHeader,
                  isDark
                    ? styles.dropdownHeaderDark
                    : styles.dropdownHeaderLight,
                ]}
              >
                <View style={styles.headerLeft}>
                  <Text
                    style={[
                      styles.headerTitle,
                      { color: isDark ? '#F5F5F4' : '#1C1917' },
                    ]}
                  >
                    Pengingat Waktu
                  </Text>

                  {unreadCount > 0 && (
                    <View
                      style={[
                        styles.newBadge,
                        {
                          backgroundColor: isDark
                            ? 'rgba(239, 68, 68, 0.2)'
                            : '#FEE2E2',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.newBadgeText,
                          { color: isDark ? '#F87171' : '#DC2626' },
                        ]}
                      >
                        {unreadCount} baru
                      </Text>
                    </View>
                  )}
                </View>

                {unreadCount > 0 && (
                  <Pressable
                    onPress={handleMarkAllAsRead}
                    hitSlop={8}
                    style={({ pressed }) => [
                      styles.markAllBtn,
                      pressed && { opacity: 0.75, transform: [{ scale: 0.96 }] },
                    ]}
                  >
                    <CheckCheck
                      size={14}
                      color={isDark ? '#FB923C' : '#EA580C'}
                      strokeWidth={2.4}
                    />
                    <Text
                      style={[
                        styles.markAllText,
                        { color: isDark ? '#FB923C' : '#EA580C' },
                      ]}
                    >
                      Tandai dibaca
                    </Text>
                  </Pressable>
                )}
              </View>

              <ScrollView
                style={styles.listScroll}
                showsVerticalScrollIndicator={false}
                bounces={false}
              >
                {notifications.length === 0 ? (
                  <View style={styles.emptyBox}>
                    <Bell
                      size={28}
                      color={isDark ? '#57534E' : '#A8A29E'}
                      style={{ opacity: 0.45 }}
                    />
                    <Text
                      style={[
                        styles.emptyText,
                        { color: isDark ? '#78716C' : '#A8A29E' },
                      ]}
                    >
                      Tidak ada peringatan waktu aktif
                    </Text>
                  </View>
                ) : (
                  notifications.map((item, idx) => {
                    const isUnread = !readKeys.has(item.key);
                    const isLast = idx === notifications.length - 1;

                    return (
                      <Pressable
                        key={item.key}
                        onPress={() => handleItemClick(item)}
                        style={({ pressed }) => [
                          styles.notifItem,
                          !isLast && {
                            borderBottomWidth: 1,
                            borderBottomColor: isDark
                              ? 'rgba(41, 37, 36, 0.8)'
                              : '#F5F5F4',
                          },
                          isDark
                            ? {
                                backgroundColor: isUnread
                                  ? 'rgba(249, 115, 22, 0.10)'
                                  : 'transparent',
                                opacity: isUnread ? 1 : 0.62,
                              }
                            : {
                                backgroundColor: isUnread
                                  ? 'rgba(255, 247, 237, 0.85)'
                                  : '#FFFFFF',
                                opacity: isUnread ? 1 : 0.68,
                              },
                          pressed && {
                            backgroundColor: isDark ? '#1C1917' : '#FAFAF9',
                          },
                        ]}
                      >
                        {renderSeverityIcon(item.severity, isUnread)}

                        <View style={styles.itemBody}>
                          <View style={styles.itemTopRow}>
                            <Text
                              numberOfLines={1}
                              style={[
                                styles.itemTitle,
                                {
                                  color: isDark
                                    ? isUnread
                                      ? '#F5F5F4'
                                      : '#A8A29E'
                                    : isUnread
                                      ? '#1C1917'
                                      : '#57534E',
                                },
                              ]}
                            >
                              {item.title}
                            </Text>
                            {isUnread && <View style={styles.unreadDot} />}
                          </View>

                          <Text
                            numberOfLines={2}
                            style={[
                              styles.itemMessage,
                              { color: isDark ? '#A8A29E' : '#78716C' },
                            ]}
                          >
                            {item.message}
                          </Text>

                          <Text
                            style={[
                              styles.itemTime,
                              { color: isDark ? '#78716C' : '#A8A29E' },
                            ]}
                          >
                            {item.timeLabel}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })
                )}
              </ScrollView>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
}

const TOP_OFFSET =
  Platform.OS === 'android'
    ? (StatusBar.currentHeight ?? 28) + 64
    : 100;

const styles = StyleSheet.create({
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  bellBtnDarkIdle: {
    backgroundColor: '#141110',
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  bellBtnDarkActive: {
    backgroundColor: '#141110',
    borderColor: 'rgba(249, 115, 22, 0.65)',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 4,
  },
  bellBtnLightIdle: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  bellBtnLightActive: {
    backgroundColor: '#FFFBEB',
    borderColor: '#F59E0B',
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  btnPressed: {
    transform: [{ scale: 0.93 }],
    opacity: 0.88,
  },
  badgePill: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#DC2626',
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
    lineHeight: 11,
  },
  modalBackdrop: {
    flex: 1,
    paddingTop: TOP_OFFSET,
    paddingHorizontal: 20,
    alignItems: 'flex-end',
  },
  dropdownCard: {
    width: '100%',
    maxWidth: 365,
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
  },
  dropdownCardDark: {
    backgroundColor: '#0C0A09',
    borderColor: 'rgba(249, 115, 22, 0.25)',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.85,
    shadowRadius: 24,
    elevation: 20,
  },
  dropdownCardLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 16,
  },
  dropdownHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  dropdownHeaderDark: {
    backgroundColor: '#120F0E',
    borderBottomColor: 'rgba(249, 115, 22, 0.16)',
  },
  dropdownHeaderLight: {
    backgroundColor: '#FAFAF9',
    borderBottomColor: '#F5F5F4',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  newBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  newBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  markAllText: {
    fontSize: 11,
    fontWeight: '700',
  },
  listScroll: {
    maxHeight: 330,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 38,
    gap: 8,
  },
  emptyText: {
    fontSize: 12,
    fontWeight: '500',
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  itemIconBox: {
    width: 34,
    height: 34,
    borderRadius: 11,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  itemBody: {
    flex: 1,
    minWidth: 0,
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemTitle: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  itemMessage: {
    marginTop: 3,
    fontSize: 11,
    lineHeight: 16,
  },
  itemTime: {
    marginTop: 5,
    fontSize: 10,
    fontWeight: '600',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
