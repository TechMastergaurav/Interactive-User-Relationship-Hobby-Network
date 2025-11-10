import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

export const getUsers = async () => (await api.get("/users")).data;
export const createUser = async (data: any) => (await api.post("/users", data)).data;
export const deleteUser = async (id: string) => (await api.delete(`/users/${id}`)).data;
export const linkUsers = async (id: string, friendId: string) =>
  (await api.post(`/users/${id}/link`, { friendId })).data;
export const unlinkUsers = async (id: string, friendId: string) =>
  (await api.post(`/users/${id}/unlink`, { friendId })).data;
export const getHobbies = async () => (await api.get("/users/hobbies")).data;

