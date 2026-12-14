import React, { useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import IntroScreen from '../components/intro/IntroScreen';
import MainHomeScreen from '../components/home/MainHomeScreen';
import AuthModal from '../components/auth/AuthModal';
import OnboardingModal from '../components/auth/OnboardingModal';
import { useAuth } from '../context/AuthContext';
import { ThemeProvider, useTheme } from '../context/ThemeContext';

const bannerAvif = require('../../assets/images/sessions2.avif');

function RootContent() {
  const [isIntroFinished, setIsIntroFinished] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { user, profile, loadingAuth, refreshProfile } = useAuth();
  const { isDark } = useTheme();

  const needsOnboarding = Boolean(!loadingAuth && user && !profile?.nis);

  const activeBg = !isIntroFinished
    ? '#080707'
    : isDark
      ? '#080707'
      : '#FAFAF9';

  return (
    <View style={[styles.root, { backgroundColor: activeBg }]}>
      <StatusBar
        barStyle={!isIntroFinished || isDark ? 'light-content' : 'dark-content'}
        backgroundColor={activeBg}
        translucent
      />

      {/* Pre-decode sessions2.avif ke RAM saat intro berjalan */}
      <Image
        source={bannerAvif}
        style={styles.preloadPixel}
        cachePolicy="memory-disk"
      />

      {!isIntroFinished ? (
        <IntroScreen onFinish={() => setIsIntroFinished(true)} />
      ) : (
        <>
          <MainHomeScreen onOpenAuth={() => setIsAuthModalOpen(true)} />

          <AuthModal
            visible={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
          />

          {needsOnboarding && user && (
            <OnboardingModal
              userId={user.id}
              onComplete={refreshProfile}
              isDark={isDark}
            />
          )}
        </>
      )}
    </View>
  );
}

export default function RootIndexScreen() {
  return (
    <ThemeProvider>
      <RootContent />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  preloadPixel: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0.01,
  },
});
