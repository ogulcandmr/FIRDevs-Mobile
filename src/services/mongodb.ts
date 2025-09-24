import { Project } from '../types';

const API_URL = 'http://localhost:3001/api';

export const addProject = async (project: Omit<Project, 'id'>): Promise<Project> => {
  try {
    const formData = new FormData();
    formData.append('title', project.title);
    formData.append('description', project.description);
    formData.append('content', project.content);
    formData.append('technology', project.technology || '');
    formData.append('status', project.status || 'active');
    formData.append('images', JSON.stringify(project.images || []));
    formData.append('likes', String(project.likes || 0));
    formData.append('comments', JSON.stringify(project.comments || []));
    if (project.imageUrl) {
      formData.append('image', {
        uri: project.imageUrl,
        type: 'image/jpeg',
        name: 'project-image.jpg',
      });
    }

    console.log('Sending project data:', formData);

    const response = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    const responseData = await response.json();
    console.log('Server response:', responseData);

    if (!response.ok) {
      throw new Error(responseData.message || 'Failed to add project');
    }

    return responseData;
  } catch (error) {
    console.error('Error adding project:', error);
    throw error;
  }
};

export const updateProject = async (id: string, project: Partial<Project>): Promise<Project> => {
  try {
    const response = await fetch(`${API_URL}/projects/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(project),
    });

    const responseData = await response.json();
    console.log('Server response:', responseData);

    if (!response.ok) {
      throw new Error(responseData.message || 'Failed to update project');
    }

    return responseData;
  } catch (error) {
    console.error('Error updating project:', error);
    throw error;
  }
};

export const deleteProject = async (id: string): Promise<void> => {
  try {
    const response = await fetch(`${API_URL}/projects/${id}`, {
      method: 'DELETE',
    });

    const responseData = await response.json();
    console.log('Server response:', responseData);

    if (!response.ok) {
      throw new Error(responseData.message || 'Failed to delete project');
    }
  } catch (error) {
    console.error('Error deleting project:', error);
    throw error;
  }
};

export const getProjects = async (): Promise<Project[]> => {
  try {
    console.log('Fetching projects from:', `${API_URL}/projects`);
    const response = await fetch(`${API_URL}/projects`);

    const responseData = await response.json();
    console.log('Server response:', responseData);

    if (!response.ok) {
      throw new Error(responseData.message || 'Failed to fetch projects');
    }

    return responseData;
  } catch (error) {
    console.error('Error fetching projects:', error);
    throw error;
  }
};

export const uploadProjectImage = async (uri: string) => {
  try {
    const formData = new FormData();
    formData.append('image', {
      uri,
      type: 'image/jpeg',
      name: 'project-image.jpg',
    });

    const response = await fetch(`${API_URL}/projects/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Failed to upload image');
    }

    return await response.json();
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
}; 