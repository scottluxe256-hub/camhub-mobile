import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Check, ChevronDown, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../context/ThemeContext';

export interface TimeDropdownOption {
  value: string;
  label: string;
  disabled: boolean;
}

interface TimeDropdownProps {
  value: string;
  placeholder: string;
  title?: string;
  options: TimeDropdownOption[];
  disabled?: boolean;
  onChange: (value: string) => void;
}

export default function TimeDropdown({
  value,
  placeholder,
  title = 'Pilih Waktu',
  options,
  disabled = false,
  onChange,
}: TimeDropdownProps) {
  const { isDark } = useTheme();
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    if (disabled) return;
    Haptics.selectionAsync().catch(() => {});
    setOpen(true);
  };

  return (
    <>
      <Pressable
        onPress={handleOpen}
        disabled={disabled}
        style={({ pressed }) => [
          styles.trigger,
          isDark ? styles.triggerDark : styles.triggerLight,
          value && styles.triggerFilled,
          disabled && styles.triggerDisabled,
          pressed && !disabled && { opacity: 0.85 },
        ]}
      >
        <Text
          style={[
            styles.triggerText,
            {
              color: value
                ? isDark
                  ? '#F5F5F4'
                  : '#1C1917'
                : isDark
                  ? '#78716C'
                  : '#A8A29E',
            },
          ]}
        >
          {value || placeholder}
        </Text>
        <ChevronDown
          size={15}
          color={isDark ? '#A8A29E' : '#78716C'}
          strokeWidth={2.2}
        />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.sheet,
              isDark ? styles.sheetDark : styles.sheetLight,
            ]}
          >
            <View style={styles.sheetHeader}>
              <Text
                style={[
                  styles.sheetTitle,
                  { color: isDark ? '#F5F5F4' : '#1C1917' },
                ]}
              >
                {title}
              </Text>
              <Pressable
                onPress={() => setOpen(false)}
                hitSlop={8}
                style={styles.closeBtn}
              >
                <X size={16} color={isDark ? '#A8A29E' : '#57534E'} />
              </Pressable>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              style={styles.list}
              renderItem={({ item }) => {
                const isSelected = item.value === value;
                return (
                  <Pressable
                    disabled={item.disabled}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      onChange(item.value);
                      setOpen(false);
                    }}
                    style={[
                      styles.optionRow,
                      isSelected &&
                        (isDark
                          ? styles.optionSelectedDark
                          : styles.optionSelectedLight),
                      item.disabled && { opacity: 0.35 },
                    ]}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        {
                          color: isSelected
                            ? '#F26500'
                            : isDark
                              ? '#E7E5E4'
                              : '#1C1917',
                          fontWeight: isSelected ? '800' : '600',
                        },
                      ]}
                    >
                      {item.label}
                      {item.disabled ? '  (Tidak tersedia)' : ''}
                    </Text>
                    {isSelected && (
                      <Check size={16} color="#F26500" strokeWidth={2.5} />
                    )}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  triggerDark: {
    backgroundColor: '#141110',
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  triggerLight: {
    backgroundColor: '#FAFAF9',
    borderColor: '#E7E5E4',
  },
  triggerFilled: {
    borderColor: 'rgba(242, 101, 0, 0.45)',
  },
  triggerDisabled: {
    opacity: 0.45,
  },
  triggerText: {
    fontSize: 14,
    fontWeight: '800',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  sheet: {
    width: '100%',
    maxWidth: 320,
    maxHeight: 360,
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
  },
  sheetDark: {
    backgroundColor: '#120F0E',
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  sheetLight: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E7E5E4',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    marginBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(168, 162, 158, 0.16)',
  },
  sheetTitle: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  closeBtn: {
    padding: 4,
  },
  list: {
    flexGrow: 0,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  optionSelectedDark: {
    backgroundColor: 'rgba(242, 101, 0, 0.15)',
  },
  optionSelectedLight: {
    backgroundColor: '#FFF7ED',
  },
  optionText: {
    fontSize: 13.5,
  },
});
