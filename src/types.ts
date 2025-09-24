export interface User {
  id: string;
  username: string;
  email: string;
  profileImage?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  content: string;
  imageUrl: string;
  technology: string;
  status: string;
  images: string[];
  likes: number;
  comments: Comment[];
  members?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Comment {
  id: string;
  userId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
} 