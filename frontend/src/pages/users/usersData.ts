export type UserStatus = "Active" | "AwaitingConfirmation";

export interface UserRecord {
	id: string;
	name: string;
	email: string;
	phone: string;
	vehicles: number;
	status: UserStatus;
	lastEvent: string;
	initials: string;
	role?: string;
	createdAt: string;
	updatedAt: string;
}
