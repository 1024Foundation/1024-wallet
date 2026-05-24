/**
 * Main Tab Navigator
 *
 * 底部 5 Tab 导航：钱包 / 活动 / 1024EX / 浏览器 / 设置
 */

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Wallet, Activity, Globe, Settings } from 'lucide-react-native';
import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { useFeatureFlagStore } from '@app/store';
import {
  HomeScreen,
  AccountManagerScreen,
  NetworkSelectorScreen,
  TokenDetailScreen,
  ReceiveScreen,
  SendScreen,
  SwapScreen,
  ActivityListScreen,
  SettingsHomeScreen,
  BrowserHomeScreen,
  DappBrowserScreen,
  EXBrowserScreen,
  ConnectionsScreen,
  MWAAuthScreen,
} from '@screens/main';
import {
  SettingsScreen,
  BackupPhraseScreen,
  AboutScreen,
  SecurityCenterScreen,
} from '@screens/settings';
import { Colors } from '@theme/colors';
import { Spacing } from '@theme/spacing';

import type {
  MainTabParamList,
  WalletStackParamList,
  ActivityStackParamList,
  BrowserStackParamList,
  SettingsStackParamList,
} from './types';

const WalletStack = createNativeStackNavigator<WalletStackParamList>();

function WalletStackNavigator() {
  return (
    <WalletStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background.primary },
      }}>
      <WalletStack.Screen name="Home" component={HomeScreen} />
      <WalletStack.Screen name="AccountManager" component={AccountManagerScreen} />
      <WalletStack.Screen name="NetworkSelector" component={NetworkSelectorScreen} />
      <WalletStack.Screen name="TokenDetail" component={TokenDetailScreen} />
      <WalletStack.Screen name="Receive" component={ReceiveScreen} />
      <WalletStack.Screen name="Send" component={SendScreen} />
      <WalletStack.Screen name="Swap" component={SwapScreen} />
    </WalletStack.Navigator>
  );
}

const ActivityStack = createNativeStackNavigator<ActivityStackParamList>();

function ActivityStackNavigator() {
  return (
    <ActivityStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background.primary },
      }}>
      <ActivityStack.Screen name="ActivityList" component={ActivityListScreen} />
    </ActivityStack.Navigator>
  );
}

const BrowserStack = createNativeStackNavigator<BrowserStackParamList>();

function BrowserStackNavigator() {
  return (
    <BrowserStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background.primary },
      }}>
      <BrowserStack.Screen name="BrowserHome" component={BrowserHomeScreen} />
      <BrowserStack.Screen name="DappBrowser" component={DappBrowserScreen} />
    </BrowserStack.Navigator>
  );
}

const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();

function SettingsStackNavigator() {
  return (
    <SettingsStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.background.primary },
      }}>
      <SettingsStack.Screen name="SettingsHome" component={SettingsHomeScreen} />
      <SettingsStack.Screen name="Settings" component={SettingsScreen} />
      <SettingsStack.Screen name="SecurityCenter" component={SecurityCenterScreen} />
      <SettingsStack.Screen name="Connections" component={ConnectionsScreen} />
      <SettingsStack.Screen name="MWAAuth" component={MWAAuthScreen} />
      <SettingsStack.Screen name="BackupPhrase" component={BackupPhraseScreen} />
      <SettingsStack.Screen name="About" component={AboutScreen} />
    </SettingsStack.Navigator>
  );
}

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  const showEXTab = useFeatureFlagStore((s) => s.flags.tabs.ex);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.primary.main,
        tabBarInactiveTintColor: Colors.text.tertiary,
        tabBarLabelStyle: styles.tabBarLabel,
      }}>
      <Tab.Screen
        name="WalletTab"
        component={WalletStackNavigator}
        options={{
          tabBarLabel: '钱包',
          tabBarIcon: ({ color, size }) => (
            <View style={styles.iconContainer}>
              <Wallet size={size} color={color} />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="ActivityTab"
        component={ActivityStackNavigator}
        options={{
          tabBarLabel: '活动',
          tabBarIcon: ({ color, size }) => (
            <View style={styles.iconContainer}>
              <Activity size={size} color={color} />
            </View>
          ),
        }}
      />

      {showEXTab && (
        <Tab.Screen
          name="EXTab"
          component={EXBrowserScreen}
          options={{
            tabBarLabel: '1024EX',
            tabBarIcon: ({ focused, size }) => (
              <View style={styles.iconContainer}>
                <Image
                  source={require('@assets/dapps/1024ex.png')}
                  style={[
                    styles.exIcon,
                    { width: size, height: size, opacity: focused ? 1 : 0.6 },
                  ]}
                  resizeMode="contain"
                />
              </View>
            ),
          }}
        />
      )}

      <Tab.Screen
        name="BrowserTab"
        component={BrowserStackNavigator}
        options={{
          tabBarLabel: '浏览器',
          tabBarIcon: ({ color, size }) => (
            <View style={styles.iconContainer}>
              <Globe size={size} color={color} />
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="SettingsTab"
        component={SettingsStackNavigator}
        options={{
          tabBarLabel: '设置',
          tabBarIcon: ({ color, size }) => (
            <View style={styles.iconContainer}>
              <Settings size={size} color={color} />
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: Colors.background.primary,
    borderTopColor: Colors.border.default,
    borderTopWidth: 1,
    height: 85,
    paddingTop: Spacing.xs,
    paddingBottom: Spacing.lg,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  iconContainer: {
    marginTop: 4,
    position: 'relative',
  },
  exIcon: {
    borderRadius: 6,
  },
});
