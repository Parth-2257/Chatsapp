import { MessageCircle } from 'lucide-react-native';
import React from 'react';

import { EmptyTabState } from '../../components/common/EmptyTabState';
import { useTheme } from '../../context/ThemeContext';

export function ChatsScreen() {
  const { theme } = useTheme();

  return (
    <EmptyTabState
      icon={<MessageCircle size={30} color={theme.colors.primary} />}
      title="Chats"
      description="Your conversations and group threads will appear here in Phase 1."
    />
  );
}
