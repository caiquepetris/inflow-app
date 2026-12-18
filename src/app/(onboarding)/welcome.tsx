import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme, useThemedStyles } from '@/theme';

const WAVE_W = 390;

function Wave({ color, opacity, duration, bottom, reverse }: {
  color: string; opacity: number; duration: number; bottom: number; reverse?: boolean;
}) {
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(x, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [x, duration]);
  const translateX = x.interpolate({
    inputRange: [0, 1],
    outputRange: reverse ? [-WAVE_W, 0] : [0, -WAVE_W],
  });
  return (
    <Animated.View style={{ position: 'absolute', left: 0, bottom, transform: [{ translateX }] }}>
      <Svg width={WAVE_W * 2} height={90} viewBox="0 0 780 90" accessibilityElementsHidden>
        <Path
          d="M0 35C65 23 130 23 195 35S325 47 390 35C455 23 520 23 585 35S715 47 780 35V90H0Z"
          fill={color}
          opacity={opacity}
        />
      </Svg>
    </Animated.View>
  );
}

export default function Welcome() {
  const router = useRouter();
  const t = useTheme();
  const { height } = useWindowDimensions();
  const s = useThemedStyles((p) => ({
    root: { flex: 1, backgroundColor: p.bg },
    hero: { backgroundColor: '#2563EB', overflow: 'hidden', justifyContent: 'flex-end' },
    logo: { position: 'absolute', left: 28, top: 72, fontSize: 28, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5 },
    body: { flex: 1, paddingHorizontal: 28, paddingTop: 8, paddingBottom: 32 },
    h1: { fontSize: 32, lineHeight: 37, fontWeight: '700', color: p.text, marginBottom: 10 },
    p: { fontSize: 16, lineHeight: 24, color: p.textMuted },
    btn: {
      marginTop: 'auto', height: 56, borderRadius: 28, backgroundColor: p.text,
      alignItems: 'center', justifyContent: 'center',
    },
    btnText: { color: p.bg, fontSize: 17, fontWeight: '600' },
  }));
  return (
    <SafeAreaView style={s.root} edges={['bottom']}>
      <View style={[s.hero, { height: Math.min(520, height * 0.58) }]}>
        <Text style={s.logo}>InFlow</Text>
        <Wave color="#FFFFFF" opacity={0.08} duration={15000} bottom={46} />
        <Wave color="#FFFFFF" opacity={0.12} duration={10000} bottom={16} reverse />
        <Wave color={t.bg} opacity={1} duration={19000} bottom={-20} />
      </View>
      <View style={s.body}>
        <Text style={s.h1} accessibilityRole="header">
          Estude no seu fluxo com o InFlow.
        </Text>
        <Text style={s.p}>Organize sua rotina, acompanhe seu tempo e mantenha a constância.</Text>
        <Pressable accessibilityRole="button" style={s.btn} onPress={() => router.push('/(onboarding)/explicacao')}>
          <Text style={s.btnText}>Vamos começar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
