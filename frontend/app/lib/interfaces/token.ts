export interface Token {
  id: string;
  user: string;
  userName: string;
  role: string;
  gender: string;
  permissions: string[];
  tokenVersion: string;
}