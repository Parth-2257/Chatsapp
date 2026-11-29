export interface UserProfile {
  id: string;
  name: string;
  username: string;
  about: string;
  avatarUri: string | null;
}

export const DEMO_USER: UserProfile = {
  id: 'demo-alex',
  name: 'Alex Morgan',
  username: 'alex',
  about: 'Available on Chatsapp',
  avatarUri: null,
};
