import React, { useEffect, useRef } from "react";
import { Animated, Easing, Platform, StyleSheet, View } from "react-native";
import { useColors } from "@/hooks/useColors";

export function BlobBackground() {
  const colors = useColors();

  const t1x = useRef(new Animated.Value(0)).current;
  const t1y = useRef(new Animated.Value(0)).current;
  const t2x = useRef(new Animated.Value(0)).current;
  const t2y = useRef(new Animated.Value(0)).current;
  const t3x = useRef(new Animated.Value(0)).current;
  const t3y = useRef(new Animated.Value(0)).current;

  function floatLoop(
    ax: Animated.Value,
    ay: Animated.Value,
    xs: number[],
    ys: number[],
    dur: number
  ) {
    const seq: Animated.CompositeAnimation[] = xs.map((x, i) =>
      Animated.parallel([
        Animated.timing(ax, { toValue: x, duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(ay, { toValue: ys[i], duration: dur, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    const loop = Animated.loop(Animated.sequence(seq));
    loop.start();
    return loop;
  }

  useEffect(() => {
    const a1 = floatLoop(t1x, t1y, [50, -30, 20, 0], [40, 70, -20, 0], 5000);
    const a2 = floatLoop(t2x, t2y, [-40, 30, -10, 0], [-30, 50, 20, 0], 6800);
    const a3 = floatLoop(t3x, t3y, [30, -50, 15, 0], [-40, 20, 40, 0], 8000);
    return () => { a1.stop(); a2.stop(); a3.stop(); };
  }, []);

  const c1 = colors.primary;
  const c2 = colors.accent ?? colors.primary;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Blob 1 — top-left, primary color */}
      <Animated.View
        style={[
          styles.blob,
          {
            width: 340,
            height: 340,
            top: -80,
            left: -100,
            backgroundColor: c1 + "2a",
            transform: [{ translateX: t1x }, { translateY: t1y }],
            // @ts-ignore — web only
            ...(Platform.OS === "web" ? { filter: "blur(70px)" } : {}),
          },
        ]}
      />
      {/* Blob 2 — top-right, accent */}
      <Animated.View
        style={[
          styles.blob,
          {
            width: 280,
            height: 280,
            top: -40,
            right: -80,
            backgroundColor: c2 + "22",
            transform: [{ translateX: t2x }, { translateY: t2y }],
            // @ts-ignore
            ...(Platform.OS === "web" ? { filter: "blur(60px)" } : {}),
          },
        ]}
      />
      {/* Blob 3 — bottom area */}
      <Animated.View
        style={[
          styles.blob,
          {
            width: 320,
            height: 320,
            bottom: 40,
            left: 40,
            backgroundColor: c1 + "18",
            transform: [{ translateX: t3x }, { translateY: t3y }],
            // @ts-ignore
            ...(Platform.OS === "web" ? { filter: "blur(80px)" } : {}),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: "absolute",
    borderRadius: 999,
  },
});
