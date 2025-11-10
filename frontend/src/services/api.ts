import axios from 'axios';
import type { User, CreateUserData } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const usersAPI = {
  getUsers: () => axios.get<User[]>(`${API_BASE_URL}/users`),
  createUser: (userData: CreateUserData) => axios.post<User>(`${API_BASE_URL}/users`, userData),
  updateUser: (id: string, userData: Partial<User>) => axios.put<User>(`${API_BASE_URL}/users/${id}`, userData),
  deleteUser: (id: string) => axios.delete(`${API_BASE_URL}/users/${id}`),
  linkUsers: (userId: string, friendId: string) => 
    axios.post(`${API_BASE_URL}/users/${userId}/link`, { friendId }),
  unlinkUsers: (userId: string, friendId: string) => 
    axios.delete(`${API_BASE_URL}/users/${userId}/unlink`, { data: { friendId } }),
  getGraphData: () => axios.get(`${API_BASE_URL}/users/graph/data`),
};