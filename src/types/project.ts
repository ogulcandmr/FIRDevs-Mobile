export interface Comment {
  id: string;
  author: {
    name: string;
    avatar: string;
  };
  content: string;
  date: string;
  likes: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  author: {
    id: string;
    name: string;
    avatar: string;
  };
  likes: number;
  comments: Comment[];
  createdAt: string;
} 