/**
 * Header Component
 *
 * 统一的页面头部组件
 */

import { useNavigation } from '@react-navigation/native';
import { ArrowLeft } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@theme/colors';
import { Spacing } from '@theme/spacing';
import { Typography } from '@theme/typography';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  rightElement?: React.ReactNode;
  onBackPress?: () => void;
}

export function Header({ title, showBack = true, rightElement, onBackPress }: HeaderProps) {
  const navigation = useNavigation();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      {/* Left - Back button */}
      <View style={styles.left}>
        {showBack && navigation.canGoBack() && (
          <Pressable
            onPress={handleBackPress}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <ArrowLeft size={24} color={Colors.text.primary} />
          </Pressable>
        )}
      </View>

      {/* Center - Title */}
      <View style={styles.center}>
        {title && <Text style={styles.title}>{title}</Text>}
      </View>

      {/* Right - Custom element */}
      <View style={styles.right}>{rightElement}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 56,
    paddingHorizontal: Spacing.md,
  },
  left: {
    width: 48,
    alignItems: 'flex-start',
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  right: {
    width: 48,
    alignItems: 'flex-end',
  },
  backButton: {
    padding: Spacing.xs,
    borderRadius: 12,
  },
  pressed: {
    opacity: 0.7,
    backgroundColor: Colors.background.tertiary,
  },
  title: {
    ...Typography.subtitle,
    color: Colors.text.primary,
  },
});

