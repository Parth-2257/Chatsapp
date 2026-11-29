import { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  Chats: undefined;
  Updates: undefined;
  Communities: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Welcome: undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  IndividualChat: { chatId: string; title: string };
  GroupChat: { groupId: string; title: string };
  NewGroup: undefined;
  ContactSelection: undefined;
  ContactProfile: { contactId: string; name: string };
  EditProfile: undefined;
};
