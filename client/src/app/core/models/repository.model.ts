export interface Repository {
  id: number;
  name: string;
  ownerName: string;
  ownerAvatarUrl: string;
  htmlUrl: string;
  description: string | null;
  language: string | null;
  stars: number;
}

export interface SearchResponse {
  totalCount: number;
  incompleteResults: boolean;
  items: Repository[];
}