export type Role = "guest" | "user" | "admin";

export interface Vehicle {
	id: string;
	make: string;
	model: string;
	year: number | null;
	userId: string;
	createdAt: string;
	updatedAt: string;
}

export interface User {
	id: string;
	email: string;
	emailVerified: boolean;
	role: Role;
	vehicles?: Vehicle[];
	createdAt: string;
	updatedAt: string;
}
