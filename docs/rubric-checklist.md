# Chatsapp — Academic Evaluation Rubric Checklist

## 1. Mobile Fundamentals & Native UI Components
- [x] Expo + React Native + TypeScript (`strict: true`) configured cleanly
- [x] `StyleSheet`-based emerald & charcoal light/dark themes (`src/constants/colors.ts`, `src/constants/theme.ts`)
- [x] Reusable native UI primitives (`Avatar`, `AppHeader`, `ConversationItem`, `FloatingActionButton`, `OverflowMenu`, `SectionHeader`, `SettingsItem`, `EmptyState`, `CustomTabBar`)
- [x] `FlatList` used for Conversations, Updates, and Communities with proper `EmptyState` handling
- [x] `SafeAreaView` / `useSafeAreaInsets` handling across headers, welcome screen, and bottom tab bar
- [x] Lucide React Native icons integrated consistently across tabs, headers, menus, and settings

## 2. Screen Architecture & Navigation
- [x] React Navigation Bottom Tabs (`Chats`, `Updates`, `Communities`, `Settings`) with custom `CustomTabBar`
- [x] React Navigation Native Stack with typed `RootStackParamList` and `MainTabParamList`
- [x] Chats screen with interactive contact search, clear search, empty state, FAB (`NewChat`), and 5-action three-dot overflow menu (`NewGroup`, `NewBroadcast`, `StarredMessages`, Mark all as read, `Settings`)
- [x] Updates screen with My Status card, Add Status action, Recent Updates, and Viewed Updates
- [x] Communities screen with New Community action, community cards, group previews, and `CommunityDetails` navigation with `route.params`
- [x] Settings screen with Profile Header (`Profile` / `EditProfile`) and organized sections (Account, Chats, Notifications, Storage and Data, Help, Session)
- [x] Separate `Profile` screen with avatar, user details, QR placeholder, and `EditProfile` navigation
- [x] All 14 secondary placeholder screens wired with titles and back navigation

## 3. Data Layer: Remote Integration & Local Persistence
- [x] Centralized typed sample data (`src/data/mockData.ts`, `src/types/chat.ts`, `src/types/user.ts`)
- [x] Reusable AsyncStorage wrapper (`getItem`, `setItem`, `removeItem`) with safe JSON parsing
- [x] Persisted demo user session (`Alex Morgan`, `@alex`) and Light/Dark theme selection
- [ ] Local persistence for created chats, messages, and edited profile fields (Phase 2+)

## 4. Real-Time UX & Message/Action Lifecycle
- [x] Interactive local unread badge clearing via "Mark all as read"
- [ ] Individual chat message sending, typing states, and delivery/read lifecycle (Phase 2)
- [ ] Group/broadcast creation & status posting flows (Phase 2+)

## 5. Device Hardware, Permissions & Media
- [x] `expo-image-picker` installed and Android/iOS config plugin prepared in `app.json`
- [ ] Runtime camera/photo library picking for avatars, chats, and status updates (Phase 2+)

## 6. Notifications, App-State Awareness & Failure Handling
- [x] `AppState` lifecycle hook (`src/hooks/useAppState.ts`) preserving current navigation screen across background transitions
- [x] `expo-notifications` installed and Android notification plugin color configured
- [ ] Local notification scheduling & tap-to-open chat routing (Phase 2+)
