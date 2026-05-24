/**
 * Onboarding Navigator
 */

import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import {
  WelcomeScreen,
  CreateOrImportScreen,
  TermsAndPrivacyScreen,
  SetPasswordScreen,
  EnableBiometricsScreen,
  ImportRecoveryPhraseScreen,
  BackupIntroScreen,
  RevealRecoveryPhraseScreen,
  ConfirmRecoveryPhraseScreen,
  OnboardingFinishScreen,
} from '@screens/onboarding';
import { Colors } from '@theme/colors';

import type { OnboardingStackParamList } from './types';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

interface OnboardingNavigatorProps {
  onComplete: () => void;
}

export function OnboardingNavigator({ onComplete }: OnboardingNavigatorProps) {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: Colors.background.primary },
      }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="CreateOrImport" component={CreateOrImportScreen} />
      <Stack.Screen name="TermsAndPrivacy" component={TermsAndPrivacyScreen} />
      <Stack.Screen name="SetPassword" component={SetPasswordScreen} />
      <Stack.Screen name="EnableBiometrics" component={EnableBiometricsScreen} />
      <Stack.Screen name="ImportRecoveryPhrase" component={ImportRecoveryPhraseScreen} />
      <Stack.Screen name="BackupIntro" component={BackupIntroScreen} />
      <Stack.Screen name="RevealRecoveryPhrase" component={RevealRecoveryPhraseScreen} />
      <Stack.Screen name="ConfirmRecoveryPhrase" component={ConfirmRecoveryPhraseScreen} />
      <Stack.Screen name="OnboardingFinish">
        {() => <OnboardingFinishScreen onFinish={onComplete} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

