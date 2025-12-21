export interface Book {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  cover?: string;
  description?: string;
  published_year?: number;
  pages?: number;
  publisher?: string;
  categories?: string;
  rating?: number;
  language?: string;
  created_at?: string;
  updated_at?: string;
  match_reason?: string;
  relevance_score?: number;
}

export interface BookSearchResponse {
  books: Book[];
  total: number;
  page: number;
  limit: number;
}

export interface SemanticSearchResponse extends BookSearchResponse {
  llm_analysis?: {
    extracted_themes: string[];
    mood: string;
    genre_hints: string[];
  };
}

export interface User {
  id: number;
  email: string;
  name: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ReadingListItem {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  cover?: string;
  added_at: string;
}



