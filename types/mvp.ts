export type Circle = {
  id: string;
  name: string;
  created_at: string;
};

export type UserProfile = {
  id: string;
  name: string;
  school: string;
  career_interest: string;
  open_to_mentorship: boolean;
  circle_id: string | null;
  created_at: string;
  updated_at: string;
};

export type PublicProfile = Pick<
  UserProfile,
  "id" | "name" | "school" | "career_interest" | "open_to_mentorship"
>;

export type MentorshipRequest = {
  id: string;
  circle_id: string;
  user_id: string;
  parent_request_id: string | null;
  body: string;
  created_at: string;
};

export type MentorshipRequestThread = MentorshipRequest & {
  author: PublicProfile | null;
  replies: Array<MentorshipRequest & { author: PublicProfile | null }>;
};
