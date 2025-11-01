import axios, { type AxiosInstance, AxiosError } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'https://chat-app-service-messenger.vercel.app/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.request.use(
      config => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      error => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      response => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  async register(username: string, email: string, password: string) {
    const response = await this.client.post('/auth/register', {
      username,
      email,
      password,
    });
    return response.data;
  }

  async login(email: string, password: string) {
    const response = await this.client.post('/auth/login', { email, password });
    return response.data;
  }

  async getProfile() {
    const response = await this.client.get('/auth/profile');
    return response.data;
  }

  async getMessages(room: string = 'general', limit: number = 50, skip: number = 0) {
    const response = await this.client.get('/messages', {
      params: { room, limit, skip },
    });
    return response.data;
  }

  async getPrivateMessages(recipientId: string, limit: number = 50, skip: number = 0) {
    const response = await this.client.get(`/messages/private/${recipientId}`, {
      params: { limit, skip },
    });
    return response.data;
  }

  async getUsers() {
    const response = await this.client.get('/users');
    return response.data;
  }

  async getOnlineUsers() {
    const response = await this.client.get('/users/online');
    return response.data;
  }

  async getUserById(userId: string) {
    const response = await this.client.get(`/users/${userId}`);
    return response.data;
  }

  async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.client.post('/messages/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async deleteMessage(messageId: string) {
    const response = await this.client.delete(`/messages/${messageId}`);
    return response.data;
  }

  async editMessage(messageId: string, text: string) {
    const response = await this.client.put(`/messages/${messageId}`, { text });
    return response.data;
  }

  async markMessageAsRead(messageId: string) {
    const response = await this.client.post(`/messages/${messageId}/read`);
    return response.data;
  }

  async markRoomAsRead(room: string) {
    const response = await this.client.post(`/messages/room/${room}/read`);
    return response.data;
  }
}

export default new ApiClient();
