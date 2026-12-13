import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';

const introVideoSource = require('../../../assets/images/intro_camhub.mp4');

interface IntroScreenProps {
  onFinish: () => void;
}

export default function IntroScreen({ onFinish }: IntroScreenProps) {
  const hasFinishedRef = useRef(false);

  const finishOnce = () => {
    if (hasFinishedRef.current) return;
    hasFinishedRef.current = true;
    onFinish();
  };

  const player = useVideoPlayer(introVideoSource, (p) => {
    p.loop = false;
    p.muted = true;
    p.play();
  });

  useEffect(() => {
    const endSubscription = player.addListener('playToEnd', () => {
      finishOnce();
    });

    const statusSubscription = player.addListener('statusChange', ({ status }) => {
      if (status === 'readyToPlay') {
        player.play();
      } else if (status === 'error') {
        finishOnce();
      }
    });

    const safetyTimer = setTimeout(() => {
      finishOnce();
    }, 5500);

    return () => {
      endSubscription.remove();
      statusSubscription.remove();
      clearTimeout(safetyTimer);
    };
  }, [player]);

  return (
    <View style={styles.container}>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#080707',
  },
});
