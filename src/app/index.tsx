import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LogOut } from 'lucide-react-native';
import IntroScreen from '../components/intro/IntroScreen';
import AuthScreen from '../components/auth/AuthScreen';
import { useAuth } from '../context/AuthContext';

const logoWebp = require('../../assets/images/logo.webp');

export default function RootIndexScreen() {
  const [isIntroFinished, setIsIntroFinished] = useState(false);
  const { user, profile, loadingAuth, signOut } = useAuth();

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#080707" translucent />

      {!isIntroFinished ? (
        <IntroScreen onFinish={() => setIsIntroFinished(true)} />
      ) : loadingAuth ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color="#F26500" />
        </View>
      ) : !user ? (
        <AuthScreen />
      ) : (
        <View style={styles.centerBox}>
          <View style={styles.logoBox}>
            <Image source={logoWebp} style={styles.logoImg} contentFit="contain" />
          </View>
          <Text style={styles.welcomeTitle}>
            Halo, {profile?.nama_lengkap || user.email}!
          </Text>
          <Text style={styles.welcomeSub}>
            {!profile?.nis
              ? 'Login berhasil! Lanjut tahap berikutnya: pasang Onboarding Data Akademik.'
              : `Role: ${profile.role.toUpperCase()} • NIS: ${profile.nis}`}
          </Text>

          <Pressable onPress={signOut} style={styles.logoutBtn}>
            <LogOut size={15} color="#FFFFFF" />
            <Text style={styles.logoutBtnText}>Keluar Akun</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#080707',
  },
  centerBox: {
    flex: 1,
    backgroundColor: '#080707',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: 'rgba(242, 101, 0, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(242, 101, 0, 0.30)',
    padding: 12,
    marginBottom: 16,
  },
  logoImg: {
    width: '100%',
    height: '100%',
  },
  welcomeTitle: {
    color: '#F5F5F4',
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  welcomeSub: {
    color: '#A8A29E',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  logoutBtn: {
    marginTop: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F26500',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
  },
  logoutBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
