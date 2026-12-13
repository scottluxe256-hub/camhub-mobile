import React, { useRef, useState } from 'react';
import { Animated, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import IntroScreen from './src/components/intro/IntroScreen';

const bannerAvif = require('./assets/sessions2.avif');
const logoWebp = require('./assets/logo.webp');

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const handleIntroFinished = () => {
    setShowIntro(false);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 350,
      useNativeDriver: true,
    }).start();
  };

  const handleReplayIntro = () => {
    fadeAnim.setValue(0);
    setShowIntro(true);
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#080707" translucent />

      {showIntro ? (
        <IntroScreen onFinish={handleIntroFinished} />
      ) : (
        <Animated.View style={[styles.mainContainer, { opacity: fadeAnim }]}>
          <View style={styles.bannerWrapper}>
            <Image
              source={bannerAvif}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
            />
            <View style={styles.bannerOverlay} />
            <Text style={styles.bannerTitle}>Akses Semua Alat Produksi.</Text>
            <Text style={styles.bannerDesc}>
              Video intro AV1 & gambar banner AVIF berhasil dimuat.
            </Text>
          </View>

          <View style={styles.centerContent}>
            <View style={styles.logoBox}>
              <Image
                source={logoWebp}
                style={styles.logoImage}
                contentFit="contain"
              />
            </View>
            <Text style={styles.welcomeTitle}>Selamat datang di CamHub</Text>
            <Text style={styles.welcomeSub}>
              Fondasi Expo siap lanjut ke layar Login Google & Email.
            </Text>

            <Pressable style={styles.replayBtn} onPress={handleReplayIntro}>
              <Text style={styles.replayBtnText}>Putar Ulang Intro</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#080707',
  },
  mainContainer: {
    flex: 1,
    backgroundColor: '#080707',
  },
  bannerWrapper: {
    height: 230,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.58)',
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '700',
    textAlign: 'center',
  },
  bannerDesc: {
    color: '#E7E5E4',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
  },
  centerContent: {
    flex: 1,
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
  logoImage: {
    width: '100%',
    height: '100%',
  },
  welcomeTitle: {
    color: '#F5F5F4',
    fontSize: 20,
    fontWeight: '800',
  },
  welcomeSub: {
    color: '#A8A29E',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
  },
  replayBtn: {
    marginTop: 24,
    backgroundColor: '#F26500',
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
  },
  replayBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
});
