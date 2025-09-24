import axios from "axios";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { Project, Comment } from '../types/project';

const BASE_URL = Platform.select({
  ios: "http://localhost:3001/api",
  android: "http://10.0.2.2:3001/api"
}); // Platform'a göre doğru host seçilir

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export const apiAuthService = {
    login: (data: {email: string, sifre: string}) => api.post('/auth/login', data),
    register: (data: {ad: string, soyad: string, email: string, sifre: string}) => api.post('/auth/register', data),
    logout: () => AsyncStorage.removeItem('token'),
    getCurrentUser: () => api.get('/auth/me'),
};

export const userService = {
    getProfile: () => 
      api.get('/user/profile'),
    updateProfile: (userData: any) => 
      api.put('/user/profile', userData),
    uploadAvatar: (formData: FormData) => {
      return api.post('/user/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    },
  };
  
  export const postService = {
    getPosts: (page: number = 1) => 
      api.get(`/posts?page=${page}`),
    createPost: (postData: any) => 
      api.post('/posts', postData),
    getPost: (id: string) => 
      api.get(`/posts/${id}`),
    updatePost: (id: string, postData: any) => 
      api.put(`/posts/${id}`, postData),
    deletePost: (id: string) => 
      api.delete(`/posts/${id}`),
    likePost: (id: string) => 
      api.post(`/posts/${id}/like`),
    commentPost: (id: string, comment: string) => 
      api.post(`/posts/${id}/comments`, { comment }),
  };
  
  export const projectService = {
    getProjects: () => 
      api.get('/projects'),
    createProject: (projectData: any) => 
      api.post('/projects', projectData),
    getProject: (id: string) => 
      api.get(`/projects/${id}`),
    updateProject: (id: string, projectData: any) => 
      api.put(`/projects/${id}`, projectData),
    deleteProject: (id: string) => 
      api.delete(`/projects/${id}`),
  };
  
  export const notificationService = {
    getNotifications: () => 
      api.get('/notifications'),
    markAsRead: (id: string) => 
      api.put(`/notifications/${id}/read`),
    markAllAsRead: () => 
      api.put('/notifications/read-all'),
  };
  
  const mapMongoToProject = (mongoProject: any): Project => ({
    id: mongoProject._id,
    title: mongoProject.title,
    description: mongoProject.description,
    imageUrl: mongoProject.images?.[0] || '',
    author: {
      id: mongoProject.userId || '',
      name: mongoProject.userName || 'Anonim',
      avatar: mongoProject.userAvatar || 'https://picsum.photos/50/50'
    },
    likes: mongoProject.likes || 0,
    comments: (mongoProject.comments || []).map((comment: any) => ({
      id: comment._id || comment.id,
      author: {
        name: comment.userName || 'Anonim',
        avatar: comment.userAvatar || 'https://picsum.photos/50/50'
      },
      content: comment.content,
      date: new Date(comment.createdAt || comment.date).toISOString().split('T')[0],
      likes: comment.likes || 0
    })),
    createdAt: mongoProject.createdAt
  });

  export const getProjectById = async (projectId: string): Promise<Project> => {
    try {
      const response = await axios.get(`${BASE_URL}/projects/${projectId}`);
      return mapMongoToProject(response.data);
    } catch (error) {
      console.error('Error fetching project:', error);
      throw error;
    }
  };
  
  export const getProjects = async (): Promise<Project[]> => {
    try {
      const response = await axios.get(`${BASE_URL}/projects`);
      return response.data.map(mapMongoToProject);
    } catch (error) {
      console.error('Error fetching projects:', error);
      throw error;
    }
  };
  
  export const createProject = async (projectData: Partial<Project>): Promise<Project> => {
    try {
      const response = await axios.post(`${BASE_URL}/projects`, {
        title: projectData.title,
        description: projectData.description,
        content: projectData.description,
        images: projectData.imageUrl ? [projectData.imageUrl] : []
      });
      return mapMongoToProject(response.data);
    } catch (error) {
      console.error('Error creating project:', error);
      throw error;
    }
  };
  
  export const updateProject = async (projectId: string, projectData: Partial<Project>): Promise<Project> => {
    try {
      const response = await axios.put(`${BASE_URL}/projects/${projectId}`, {
        title: projectData.title,
        description: projectData.description,
        content: projectData.description,
        images: projectData.imageUrl ? [projectData.imageUrl] : []
      });
      return mapMongoToProject(response.data);
    } catch (error) {
      console.error('Error updating project:', error);
      throw error;
    }
  };
  
  export const deleteProject = async (projectId: string): Promise<void> => {
    try {
      await axios.delete(`${BASE_URL}/projects/${projectId}`);
    } catch (error) {
      console.error('Error deleting project:', error);
      throw error;
    }
  };
  
  export const likeProject = async (projectId: string): Promise<void> => {
    try {
      await axios.post(`${BASE_URL}/projects/${projectId}/like`);
    } catch (error) {
      console.error('Error liking project:', error);
      throw error;
    }
  };
  
  export const commentOnProject = async (projectId: string, comment: string): Promise<Comment> => {
    try {
      const response = await axios.post(`${BASE_URL}/projects/${projectId}/comments`, { content: comment });
      return {
        id: response.data._id,
        author: {
          name: response.data.userName || 'Anonim',
          avatar: response.data.userAvatar || 'https://picsum.photos/50/50'
        },
        content: response.data.content,
        date: new Date(response.data.createdAt).toISOString().split('T')[0],
        likes: response.data.likes || 0
      };
    } catch (error) {
      console.error('Error commenting on project:', error);
      throw error;
    }
  };
  
  export default api;





