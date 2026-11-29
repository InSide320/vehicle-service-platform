import api from "./axios";
import { User } from "../types/users";

export const getMe = async ():Promise<User> => {
	const response = await api.get<User>("/users/me");
	return response.data;
}

export const getUsers = async ():Promise<User[]> => {
	const response = await api.get<User[]>("/users");
	return response.data;
}

export const getUsersWithVehicles = async ():Promise<User[]> => {
	const response = await api.get<User[]>("/users/with-vehicles");
	return response.data;
}

export const getUser = async (id: string): Promise<User> => {
	const response = await api.get<User>(`/users/${id}`);
	return response.data;
};

export const updateUserEmail = async (id: string, email: string): Promise<User> => {
	const response = await api.patch<User>(`/users/${id}/email`, { email });
	return response.data;
};

export const updateUserRole = async (id: string, role: User["role"]): Promise<User> => {
	const response = await api.patch<User>(`/users/${id}/role`, { Role: role });
	return response.data;
};

export const deleteUser = async (id: string): Promise<void> => {
	await api.delete(`/users/${id}`);
};
