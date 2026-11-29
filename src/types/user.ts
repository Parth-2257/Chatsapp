export interface UserProfile {
  id: string;
  name: string;
  username: string;
  about: string;
  phone: string;
  avatarUri: string | null;
}

export const DEMO_USER: UserProfile = {
  id: 'demo-alex',
  name: 'Alex Morgan',
  username: 'alex',
  about: 'Available on Chatsapp',
  phone: '+1 (555) 014-8920',
  avatarUri: null,
};
