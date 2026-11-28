import { MessageCircle } from "lucide-react-native";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Colors } from "@/constants/colors";

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
      <View className="flex-1 items-center justify-center px-6">
        <View className="mb-6 h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 dark:bg-indigo-950/60">
          <MessageCircle
            size={40}
            color={Colors.brand.primary}
            strokeWidth={2}
          />
        </View>

        <Text className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Nexa
        </Text>

        <Text className="mt-2 text-center text-base text-slate-500 dark:text-slate-400">
          Modern messaging, simplified.
        </Text>
      </View>
    </SafeAreaView>
  );
}
