import { Role } from "../generated/prisma/client.js";

export interface User {
	id: string;
	email: string;
	emailVerified: boolean;
	role: Role;
	createdAt: Date;
	updatedAt: Date | null;
}

export interface UserRow extends User {
	passwordHash: string;
}
