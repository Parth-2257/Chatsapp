# Chatsapp — Academic Evaluation Rubric Checklist

> Status legend: `[x]` implemented & verified at TypeScript/Metro bundle level (interactive device/simulator walkthrough items are listed in the final manual checklist); `[ ]` not supported in local prototype or pending device/cloud execution.

## 1. Mobile Fundamentals & Native UI
- [x] Expo SDK 58 + React Native + TypeScript (`strict: true`) configured cleanly
- [x] `StyleSheet`-based monochrome black-and-white Light (`#FFFFFF`) and Dark (`#000000`) themes (`src/constants/colors.ts`, `src/constants/theme.ts`)
- [x] Reusable native components (`Avatar`, `AppHeader`, `ConversationItem`, `ContactPickerList`, `MessageBubble`, `MessageActionModal`, `FloatingActionButton`, `OverflowMenu`, `SectionHeader`, `SettingsItem`, `EmptyState`, `CustomTabBar`)
- [x] `FlatList` used for Conversations, Messages, Contacts Directory, Starred Messages, Updates, and Communities
- [x] `KeyboardAvoidingView`, `softwareKeyboardLayoutMode: "resize"`, and `SafeAreaView` / `useSafeAreaInsets` handling across forms, chat composers, headers, and bottom tab bar
- [x] `AppState` lifecycle listener (`src/hooks/useAppState.ts`) preserving navigation/conversation state across background transitions

## 2. Screen Architecture & Navigation
- [x] React Navigation Bottom Tabs (`Chats`, `Updates`, `Communities`, `Settings`) with `CustomTabBar`
- [x] React Navigation Native Stack with typed `RootStackParamList` and `MainTabParamList`
- [x] Individual Chat (`IndividualChatScreen`), Group Chat (`GroupChatScreen`), and full-screen `StatusViewer` (`StatusViewerScreen`) wired via `route.params` IDs with back navigation
- [x] Group creation flow (`NewGroupScreen` → `GroupDetailsSetupScreen` → `GroupChatScreen`) and management (`GroupInfoScreen`, `AddGroupMembersScreen`)
- [x] Contacts Directory (`NewChatScreen` → `ContactProfileScreen`) and Profile editing (`ProfileScreen` → `EditProfileScreen`)
- [x] Functional Settings screens (`AccountSettings`, `PrivacySettings`, `ChatSettings`, `NotificationSettings`, `StorageSettings`, `HelpScreen`) and `StarredMessagesScreen`

## 3. Data Layer: Remote Integration & Local Persistence
- [x] Remote contacts fetched from `https://jsonplaceholder.typicode.com/users` (`src/services/contactsService.ts`) with loading indicator, error state, Retry action, search, and offline cache/mock fallback
- [x] Duplicate individual conversation prevention (`startOrOpenConversation`)
- [x] Reusable AsyncStorage wrapper (`getItem`, `setItem`, `removeItem`) using `JSON.stringify` / `JSON.parse` with malformed-data fallback
- [x] Local persistence for user profile, demo session, app settings, theme, conversations, groups, messages, reactions, replies, pinned messages, and viewed status IDs (`VIEWED_STATUS_IDS`)

## 4. Real-Time UX & Message/Action Lifecycle
- [x] Left/right distinct monochrome message bubbles with natural text wrapping and timestamps
- [x] Outgoing message lifecycle (`sending` → `sent`, controlled `failed` simulation, and in-place retry without duplicates)
- [x] Long-press interactions: reply with preview, emoji reactions (add/remove), clipboard copy (`expo-clipboard`), pin/unpin + Pinned viewer, and local delete
- [x] Group incoming message simulation (`senderName` displayed on bubbles, clearly labeled as local simulation without backend)

## 5. Device Hardware, Permissions & Media
- [x] Gallery & Camera permission checks, denial/revocation handling (`Linking.openSettings` prompt), and cancellation safety (`src/utils/imagePicker.ts`)
- [x] Image preview before sending and removal option in both `IndividualChatScreen` and `GroupChatScreen`, plus Profile & Group avatar selection
- [x] Clear distinction of temporary local media URIs with graceful error fallback if unavailable after restart

## 6. Notifications, App-State Awareness & Failure Handling
- [x] Local notifications (`src/services/notificationService.ts`) with permission requests, Android channel configuration (`chatsapp-messages`), duplicate suppression, and active-chat suppression
- [x] Notification tap navigation (`navigationRef` in `AppNavigator.tsx` + response listeners in `App.tsx`) opening the target `IndividualChat` or `GroupChat`
- [x] Safe error handling for offline API fetches, permission denials, unavailable simulator camera, and malformed AsyncStorage values
- [ ] Cloud Android APK build & physical Android device installation verification (pending `eas login` / EAS Build)
