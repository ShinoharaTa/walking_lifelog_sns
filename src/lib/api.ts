// API レスポンス型
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

// ユーザー型
export interface User {
  id: number;
  username: string;
  displayName: string;
  email: string;
  avatarUrl: string | null;
  bio: string | null;
  ratingTier: string;
  createdAt: string;
}

export interface UserStats {
  totalSteps: number;
  totalPosts: number;
  totalReactionsReceived: number;
  totalPoints: number;
  ratingTier: string;
}

export interface TodaySteps {
  stepCount: number;
  slotsAvailable: number;
  slotsUsed: number;
  slotsRemaining: number;
}

// 投稿型
export interface Post {
  id: number;
  user: {
    id: number;
    username: string;
    displayName: string;
    avatarUrl: string | null;
    ratingTier: string;
  };
  content: string;
  imageUrl: string | null;
  location: string | null;
  stepCount: number;
  slotUsed: number;
  reactions: Record<string, number>;
  myReactions?: string[];
  createdAt: string;
}

// API クライアント
const API_BASE = "/api";

async function fetchApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  return res.json();
}

// 認証 API
export const authApi = {
  signup: (data: {
    username: string;
    displayName: string;
    email: string;
    password: string;
  }) =>
    fetchApi<{ user: User }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    fetchApi<{ user: User; stats: UserStats }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  logout: () =>
    fetchApi<{ message: string }>("/auth/logout", {
      method: "POST",
    }),

  me: () =>
    fetchApi<{
      user: User;
      stats: UserStats;
      today: TodaySteps;
    }>("/auth/me"),
};

// 歩数 API
export const stepsApi = {
  getToday: () =>
    fetchApi<{
      stepDate: string;
      stepCount: number;
      slotsAvailable: number;
      slotsUsed: number;
      slotsRemaining: number;
      nextSlotAt: number;
      stepsToNextSlot: number | null;
    }>("/steps/today"),

  updateToday: (stepCount: number) =>
    fetchApi<{
      stepDate: string;
      stepCount: number;
      slotsAvailable: number;
      slotsUsed: number;
      slotsRemaining: number;
      pointsEarned: number;
    }>("/steps/today", {
      method: "PUT",
      body: JSON.stringify({ stepCount }),
    }),
};

// 投稿 API
export const postsApi = {
  getTimeline: (params?: { limit?: number; cursor?: string; userId?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.cursor) searchParams.set("cursor", params.cursor);
    if (params?.userId) searchParams.set("user_id", params.userId.toString());
    const query = searchParams.toString();
    return fetchApi<{
      posts: Post[];
      nextCursor: string | null;
      hasMore: boolean;
    }>(`/posts${query ? `?${query}` : ""}`);
  },

  create: (data: { content: string; imageUrl?: string | null; location?: string | null }) =>
    fetchApi<{
      post: Post;
      slotsRemaining: number;
      pointsEarned: number;
    }>("/posts", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  get: (id: number) =>
    fetchApi<{ post: Post }>(`/posts/${id}`),

  delete: (id: number) =>
    fetchApi<{ message: string }>(`/posts/${id}`, {
      method: "DELETE",
    }),

  addReaction: (postId: number, reactionType: string) =>
    fetchApi<{ reactions: Record<string, number>; pointsEarned: number }>(
      `/posts/${postId}/reactions`,
      {
        method: "POST",
        body: JSON.stringify({ reactionType }),
      }
    ),

  removeReaction: (postId: number, reactionType: string) =>
    fetchApi<{ reactions: Record<string, number> }>(
      `/posts/${postId}/reactions?type=${reactionType}`,
      {
        method: "DELETE",
      }
    ),
};
