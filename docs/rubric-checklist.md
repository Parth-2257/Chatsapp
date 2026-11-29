# Chatsapp — Academic Evaluation Rubric Checklist

## 1. Project Setup & Architecture
- [x] Expo + React Native + TypeScript (`strict: true`) initialized cleanly
- [x] `npm start` configured as `expo start --ios`
- [x] Modular `src/` folder structure (`navigation`, `screens`, `components`, `constants`, `context`, `hooks`, `services`, `types`, `utils`)
- [x] Zero forbidden dependencies (no Supabase, Firebase, MongoDB, or NativeWind)

## 2. Navigation Foundation
- [x] React Navigation Native Stack + Bottom Tabs configured
- [x] Main Bottom Tabs (`Chats`, `Updates`, `Communities`, `Settings`)
- [x] TypeScript route parameter definitions (`RootStackParamList`, `MainTabParamList`)
- [x] Prepared Native Stack routes (`IndividualChat`, `GroupChat`, `NewGroup`, `ContactSelection`, `ContactProfile`, `EditProfile`)
- [ ] Interactive chat, group creation, contact selection, and profile editing screens (Phase 1+)

## 3. UI, Styling & Theme System
- [x] React Native `StyleSheet` used throughout (no NativeWind)
- [x] Centralized light & dark color palettes (`src/constants/colors.ts`) with green messaging accent
- [x] Centralized spacing, radius, and typography (`src/constants/theme.ts`)
- [x] `ThemeContext` persisting selected theme mode via AsyncStorage
- [x] Lucide React Native icons integrated in navigation and screens

## 4. Local Storage & Demo User State
- [x] Reusable `storageService` (`getItem`, `setItem`, `removeItem`) with `JSON.stringify` / `JSON.parse` and safe error handling
- [x] Demo user profile (`Alex Morgan`, `@alex`, `Available on Chatsapp`)
- [x] Welcome screen with `Continue as Demo User` flow persisted in AsyncStorage
- [ ] Local messages, groups, and status updates persistence (Phase 1+)

## 5. Device Features & App Lifecycle
- [x] `AppState` listener hook (`src/hooks/useAppState.ts`) tracking active/background transitions
- [x] `expo-image-picker` and `expo-notifications` installed (Expo-compatible versions)
- [ ] Profile/chat media picking UI with `expo-image-picker` (Phase 1+)
- [ ] Local simulated notification triggers with `expo-notifications` (Phase 1+)

## 6. Verification & Documentation
- [x] `npx tsc --noEmit` passes with zero errors
- [x] Expo bundle verified cleanly
- [x] `docs/rubric-checklist.md` created and kept accurate
- [x] Verified `npm start` / iOS Simulator startup
