import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { WLLColors, FontFamilies } from '@/constants/theme';
import { apiFetch } from '@/config/api';
import { drawerStore } from '@/store/drawerStore';

interface BrandHeaderProps {
  showBack?: boolean;
  title?: string;
  subtitle?: string;
  rightActionIcon?: keyof typeof Ionicons.glyphMap;
  onRightAction?: () => void;
  lightMode?: boolean;
}

export function BrandHeader({
  showBack = false,
  title,
  subtitle,
  rightActionIcon,
  onRightAction,
  lightMode = true,
}: BrandHeaderProps) {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch('/api/v1/notifications');
        if (!res.ok || !active) return;
        const data = await res.json();
        if (active) {
          if (typeof data?.unreadCount === 'number') {
            setUnreadCount(data.unreadCount);
          } else if (Array.isArray(data?.items)) {
            setUnreadCount(data.items.filter((n: any) => !n.read).length);
          } else if (Array.isArray(data)) {
            setUnreadCount(data.filter((n: any) => !n.read).length);
          }
        }
      } catch {
        // Keep 0 if offline
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <View style={[styles.container, !lightMode && styles.containerDark]}>
      <View style={styles.leftRow}>
        <TouchableOpacity
          onPress={() => drawerStore.open(title || 'Overview')}
          style={[styles.menuBtn, !lightMode && styles.menuBtnDark]}
          activeOpacity={0.75}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Open Navigation Menu"
        >
          <Ionicons
            name="menu"
            size={22}
            color={lightMode ? WLLColors.navy : '#102A5C'}
          />
        </TouchableOpacity>

        {showBack ? (
          <TouchableOpacity
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/dashboard' as any))}
            style={[styles.backBtn, !lightMode && styles.backBtnDark]}
            activeOpacity={0.75}
          >
            <Ionicons
              name="arrow-back"
              size={20}
              color={lightMode ? WLLColors.navy : WLLColors.white}
            />
          </TouchableOpacity>
        ) : null}

        {title ? (
          <View style={{ flex: 1, minWidth: 0, paddingRight: 4 }}>
            <Text style={[styles.pageTitle, !lightMode && styles.textWhite]} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={[styles.pageSubtitle, !lightMode && styles.textMutedLight]} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        ) : (
          <TouchableOpacity
            style={styles.brandRow}
            activeOpacity={0.85}
            onPress={() => router.push('/(tabs)/dashboard' as any)}
          >
            <View style={styles.logoMark}>
              <View style={styles.logoTowerBlue} />
              <View style={styles.logoTowerOrange} />
              <Ionicons name="business" size={18} color={WLLColors.navy} style={styles.logoIcon} />
            </View>
            <View>
              <View style={styles.brandNameRow}>
                <Text style={[styles.brandWhats, !lightMode && styles.textWhite]}>Whats</Text>
                <Text style={styles.brandLandlord}>Landlord</Text>
              </View>
              <Text style={styles.brandTagline}>PROPERTY MANAGEMENT</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.rightRow}>
        <TouchableOpacity
          style={[styles.iconButton, !lightMode && styles.iconButtonDark]}
          onPress={() => router.push('/notifications' as any)}
          activeOpacity={0.75}
        >
          <Ionicons
            name="notifications-outline"
            size={20}
            color={lightMode ? WLLColors.navy : WLLColors.white}
          />
          {unreadCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          ) : null}
        </TouchableOpacity>

        {rightActionIcon && onRightAction ? (
          <TouchableOpacity
            style={styles.orangeActionBtn}
            onPress={onRightAction}
            activeOpacity={0.8}
          >
            <Ionicons name={rightActionIcon} size={18} color={WLLColors.white} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.profilePill}
            onPress={() => router.push('/profile' as any)}
            activeOpacity={0.8}
          >
            <Ionicons name="person-circle-outline" size={22} color={WLLColors.white} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: WLLColors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  containerDark: {
    backgroundColor: '#0F172A',
    borderBottomColor: '#1E293B',
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnDark: {
    backgroundColor: '#EFF6FF',
  },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuBtnDark: {
    backgroundColor: '#EFF6FF',
    borderColor: '#DBEAFE',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexShrink: 1,
    minWidth: 0,
  },
  logoMark: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FFF7ED',
    borderWidth: 1.5,
    borderColor: WLLColors.orange,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoTowerBlue: {
    position: 'absolute',
    bottom: 4,
    left: 6,
    width: 5,
    height: 14,
    backgroundColor: WLLColors.skyBanner,
    borderRadius: 2,
  },
  logoTowerOrange: {
    position: 'absolute',
    bottom: 4,
    right: 6,
    width: 5,
    height: 20,
    backgroundColor: WLLColors.orange,
    borderRadius: 2,
  },
  logoIcon: {
    zIndex: 2,
  },
  brandNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandWhats: {
    fontFamily: FontFamilies.bold,
    fontSize: 17,
    color: WLLColors.navy,
    letterSpacing: -0.3,
  },
  brandLandlord: {
    fontFamily: FontFamilies.bold,
    fontSize: 17,
    color: WLLColors.orange,
    letterSpacing: -0.3,
  },
  brandTagline: {
    fontFamily: FontFamilies.medium,
    fontSize: 8.5,
    color: WLLColors.skyBanner,
    letterSpacing: 0.9,
    marginTop: 1,
  },
  pageTitle: {
    fontFamily: FontFamilies.bold,
    fontSize: 18,
    color: WLLColors.navy,
  },
  pageSubtitle: {
    fontFamily: FontFamilies.regular,
    fontSize: 11.5,
    color: WLLColors.textMuted,
    marginTop: 1,
  },
  textWhite: {
    color: WLLColors.white,
  },
  textMutedLight: {
    color: '#94A3B8',
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconButtonDark: {
    backgroundColor: '#1E3A5F',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: WLLColors.orange,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: FontFamilies.semiBold,
    color: WLLColors.white,
    fontSize: 9.5,
  },
  orangeActionBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: WLLColors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilePill: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: WLLColors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

