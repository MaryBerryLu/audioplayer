export interface Track {
  id: number;
  title: string;
  artist: string;
  duration: number;      
  size_mb: number;
  encoded_audio: string;
  album?: string;
  addedAt?: string;
  cover?: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  token?: string;
}

export interface RegisterResponse {
  message: string;
  user?: { username: string };
}

export interface MessageResponse {
  message: string;
}

export interface SearchInputOptions {
    placeholder?: string;
    onChange: (query: string) => void;
    parent?: HTMLElement;
    className?: string;
    styles?: Partial<CSSStyleDeclaration>;
    debounceMs?: number; 
}