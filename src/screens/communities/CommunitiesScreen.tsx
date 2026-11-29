import { Users } from 'lucide-react-native';
import React from 'react';

import { EmptyTabState } from '../../components/common/EmptyTabState';
import { useTheme } from '../../context/ThemeContext';

export function CommunitiesScreen() {
  const { theme } = useTheme();

  return (
    <EmptyTabState
      icon={<Users size={30} color={theme.colors.primary} />}
      title="Communities"
      description="Group communities and shared spaces are scheduled for upcoming phases."
    />
  );
}
