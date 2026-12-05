export type Topic =
  | "hidden-places"
  | "hiker-stories"
  | "food-trails"
  | "solo-travel";

export interface TopicMeta {
  slug: Topic;
  label: string;
  shortSubtitle: string;
}

export const COMMUNITY_TOPICS: readonly TopicMeta[] = [
  {
    slug: "hidden-places",
    label: "Hidden places",
    shortSubtitle: "Quiet corners, side streets, and detours rarely marked on maps.",
  },
  {
    slug: "hiker-stories",
    label: "Hiker stories",
    shortSubtitle: "Early trailheads, high passes, and miles earned on foot.",
  },
  {
    slug: "food-trails",
    label: "Food trails",
    shortSubtitle: "Late-night stalls, family kitchens, and regional tables worth a detour.",
  },
  {
    slug: "solo-travel",
    label: "Solo travel",
    shortSubtitle: "Traveling light, moving at your own pace, and finding company along the way.",
  },
] as const;

export const TOPIC_LABELS: Record<Topic, string> = {
  "hidden-places": "Hidden places",
  "hiker-stories": "Hiker stories",
  "food-trails": "Food trails",
  "solo-travel": "Solo travel",
};

export function isTopic(value: string | null | undefined): value is Topic {
  return (
    value === "hidden-places" ||
    value === "hiker-stories" ||
    value === "food-trails" ||
    value === "solo-travel"
  );
}

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
}

export interface PostImage {
  id: string;
  url: string;
  altText?: string;
  position: number;
}

export interface Post {
  id: string;
  author: Profile;
  text: string;
  topic: Topic;
  placeName?: string;
  country?: string;
  images: PostImage[];
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
  savedByMe: boolean;
  createdAt: string;
  status: "published" | "removed";
}

export interface Comment {
  id: string;
  postId: string;
  author: Profile;
  body: string;
  createdAt: string;
  likeCount: number;
  likedByMe: boolean;
}

export interface ListPostsParams {
  topic?: Topic | null;
  cursor?: string | null;
  limit?: number;
}

export interface ListPostsResponse {
  posts: Post[];
  nextCursor: string | null;
}

export interface NewPostImageInput {
  url: string;
  altText?: string;
  position: number;
}

export interface CreatePostInput {
  text: string;
  topic: Topic;
  placeName?: string;
  country?: string;
  images: NewPostImageInput[];
}

export interface UpdatePostInput {
  text: string;
  topic: Topic;
  placeName?: string;
  country?: string;
  images?: NewPostImageInput[];
}

export interface ReportContentInput {
  postId?: string;
  commentId?: string;
  reason: string;
}

export interface ProfileWithPosts {
  profile: Profile;
  posts: Post[];
}
