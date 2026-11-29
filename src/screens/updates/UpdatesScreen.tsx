import { CircleDashed } from 'lucide-react-native';
import React from 'react';

import { EmptyTabState } from '../../components/common/EmptyTabState';
import { useTheme } from '../../context/ThemeContext';

export function UpdatesScreen() {
  const { theme } = useTheme();

  return (
    <EmptyTabState
      icon={<CircleDashed size={30} color={theme.colors.primary} />}
      title="Updates"
      description="Status updates and local announcements will be added in a later phase."
    />
  );
}
