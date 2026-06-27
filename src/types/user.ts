export interface UserPreferences {
  defaultMoodId?: string;
  themeId?: string;
  notificationsEnabled: boolean;
}

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  preferences: UserPreferences;
  createdAt: string;
  updatedAt: string;
}
