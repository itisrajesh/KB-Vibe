import { Feather } from "@expo/vector-icons";
import React from "react";
import { TouchableOpacity, StyleSheet } from "react-native";
import { useNav } from "@/context/NavContext";
import { useColors } from "@/hooks/useColors";

export function HamburgerButton() {
  const { openDrawer } = useNav();
  const colors = useColors();
  return (
    <TouchableOpacity
      onPress={openDrawer}
      style={[styles.btn, { backgroundColor: `${colors.primary}12` }]}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      activeOpacity={0.7}
    >
      <Feather name="menu" size={20} color={colors.primary} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
