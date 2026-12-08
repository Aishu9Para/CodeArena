// ─── Auth / User ─────────────────────────────────────────────────────────────

export type Role = 'STUDENT' | 'ORGANIZER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  college?: string | null;
  isBlocked: boolean;
  createdAt: string;
  profile?: Profile | null;
  // populated by profile endpoints
  registrations?: Array<{
    id: string;
    contestId: string;
    contest: { id: string; title: string; status: string; startTime: string; endTime: string };
  }>;
  certificates?: Array<{
    id: string;
    contestId: string;
    rank: number | null;
    score: number | null;
    issuedAt: string;
    contest: { id: string; title: string };
  }>;
}

export interface Profile {
  id: string;
  userId: string;
  avatarUrl?: string | null;
  bio?: string | null;
  github?: string | null;
  linkedin?: string | null;
  website?: string | null;
  totalSolved: number;
  totalContests: number;
  totalCerts: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// ─── Contest ──────────────────────────────────────────────────────────────────

export type ContestStatus =
  | 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'
  | 'UPCOMING' | 'RUNNING' | 'COMPLETED' | 'CANCELLED';

export type ContestVisibility = 'PUBLIC' | 'PRIVATE';

export interface Contest {
  id: string;
  title: string;
  description: string;
  rules?: string | null;
  bannerUrl?: string | null;
  prize?: string | null;
  organizerId: string;
  organizer: { id: string; name: string; college?: string | null };
  status: ContestStatus;
  visibility: ContestVisibility;
  accessPassword?: string | null;
  startTime: string;
  endTime: string;
  duration: number;
  registrationDeadline: string;
  createdAt: string;
  problems?: ContestProblem[];
  announcements?: Announcement[];
  _count?: { registrations: number };
}

export interface ContestProblem {
  id: string;
  contestId: string;
  problemId: string;
  orderIndex: number;
  maxScore: number;
  problem: Pick<Problem, 'id' | 'title' | 'difficulty' | 'tags' | 'maxScore'>;
}

// ─── Problem ──────────────────────────────────────────────────────────────────

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface Problem {
  id: string;
  title: string;
  description: string;
  inputFormat?: string | null;
  outputFormat?: string | null;
  constraints?: string | null;
  explanation?: string | null;
  difficulty: Difficulty;
  tags: string[];
  maxScore: number;
  timeLimit: number;
  memoryLimit: number;
  isPublic: boolean;
  creatorId: string;
  createdAt: string;
  examples?: Example[];
}

export interface Example {
  id: string;
  input: string;
  output: string;
  explanation?: string | null;
  orderIndex: number;
}

// ─── Submission ───────────────────────────────────────────────────────────────

export type SubmissionStatus =
  | 'PENDING' | 'ACCEPTED' | 'WRONG_ANSWER'
  | 'TIME_LIMIT_EXCEEDED' | 'COMPILATION_ERROR' | 'RUNTIME_ERROR' | 'PARTIAL';

export interface Submission {
  id: string;
  userId: string;
  problemId: string;
  contestId?: string | null;
  language: string;
  code?: string | null;
  fileUrl?: string | null;
  status: SubmissionStatus;
  score: number;
  penalty: number;
  timeTaken?: number | null;
  submittedAt: string;
  problem?: Pick<Problem, 'id' | 'title'>;
  contest?: Pick<Contest, 'id' | 'title'> | null;
  user?: Pick<User, 'id' | 'name'>;
}

// ─── Leaderboard ──────────────────────────────────────────────────────────────

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  college?: string | null;
  avatarUrl?: string | null;
  solved: number;
  score: number;
  penalty: number;
  lastAccepted?: string | null;
}

// ─── Announcement ─────────────────────────────────────────────────────────────

export interface Announcement {
  id: string;
  contestId: string;
  authorId: string;
  title: string;
  content: string;
  createdAt: string;
  author?: Pick<User, 'id' | 'name'>;
}

// ─── Notification ─────────────────────────────────────────────────────────────

export type NotificationType =
  | 'CONTEST_STARTED' | 'CONTEST_ENDING_SOON' | 'CONTEST_REGISTERED'
  | 'ANNOUNCEMENT' | 'CERTIFICATE_READY' | 'SUBMISSION_RESULT'
  | 'ROLE_CHANGED' | 'CONTEST_APPROVED' | 'CONTEST_REJECTED' | 'SYSTEM';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

// ─── Certificate ──────────────────────────────────────────────────────────────

export interface Certificate {
  id: string;
  userId: string;
  contestId: string;
  rank?: number | null;
  score?: number | null;
  certificateUrl?: string | null;
  issuedAt: string;
  contest?: Pick<Contest, 'id' | 'title' | 'endTime'>;
  user?: Pick<User, 'name' | 'email' | 'college'>;
}

// ─── Registration ─────────────────────────────────────────────────────────────

export type RegistrationStatus = 'REGISTERED' | 'PRESENT' | 'COMPLETED' | 'DISQUALIFIED';

export interface Registration {
  id: string;
  userId: string;
  contestId: string;
  status: RegistrationStatus;
  registeredAt: string;
  contest?: Contest;
}

// ─── API ──────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: unknown;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export interface AdminAnalytics {
  totalUsers: number;
  totalStudents: number;
  totalOrganizers: number;
  totalAdmins: number;
  totalContests: number;
  totalProblems: number;
  totalSubmissions: number;
  recentUsers: { month: string; count: number }[];
  contestsByStatus: { status: ContestStatus; _count: { _all: number } }[];
}

export interface Report {
  id: string;
  reportedById: string;
  type: 'USER' | 'PROBLEM' | 'CONTEST';
  status: 'OPEN' | 'RESOLVED' | 'DISMISSED';
  reason: string;
  contestId?: string | null;
  problemId?: string | null;
  reportedUserId?: string | null;
  resolvedNote?: string | null;
  createdAt: string;
  reportedBy?: Pick<User, 'id' | 'name'>;
  reportedUser?: Pick<User, 'id' | 'name'> | null;
}
