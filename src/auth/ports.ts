export interface Session {
  uid: string;
  email: string;
  token(refresh?: boolean): Promise<string>;
}
export interface Identity {
  observe(listener: (session: Session | null) => void): () => void;
  google(): Promise<void>;
  login(email: string, password: string): Promise<void>;
  register(email: string, password: string): Promise<void>;
  recover(email: string): Promise<void>;
  logout(): Promise<void>;
}
