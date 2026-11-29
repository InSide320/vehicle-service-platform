import { UserRecord } from "./usersData";

const STORAGE_KEY = "vehicle-service-platform.mock-users";

export function getMockUsers(): UserRecord[] {
	try {
		const value = localStorage.getItem(STORAGE_KEY);
		if (!value) return [];
		const users: unknown = JSON.parse(value);
		return Array.isArray(users) ? (users as UserRecord[]) : [];
	} catch {
		return [];
	}
}

export function saveMockUser(user: UserRecord) {
	localStorage.setItem(STORAGE_KEY, JSON.stringify([...getMockUsers(), user]));
}
