import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp, NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Community, Contact } from '../types/chat';

export type MainTabParamList = {
  Chats: undefined;
  Updates: undefined;
  Communities: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Welcome: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  IndividualChat: { conversationId: string };
  NewChat: undefined;
  ContactProfile: { contact: Contact };
  NewGroup: undefined;
  GroupDetailsSetup: { memberIds: string[] };
  GroupChat: { groupId: string };
  GroupInfo: { groupId: string };
  AddGroupMembers: { groupId: string };
  NewBroadcast: undefined;
  StarredMessages: undefined;
  CommunityDetails: { community: Community };
  NewCommunity: undefined;
  StatusViewer: { statusId: string; statusIds: string[] };
  Profile: undefined;
  EditProfile: undefined;
  AccountSettings: undefined;
  PrivacySettings: undefined;
  ChatSettings: undefined;
  NotificationSettings: undefined;
  StorageSettings: undefined;
  HelpScreen: { initialSection?: 'help' | 'about' } | undefined;
};

export type MainTabCompositeNav<T extends keyof MainTabParamList> = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, T>,
  NativeStackNavigationProp<RootStackParamList>
>;
