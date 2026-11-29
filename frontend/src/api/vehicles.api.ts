import api from "./axios";
import { User, Vehicle } from "../types/users";

export type VehicleInput = Pick<Vehicle, "make" | "model"> & {
	year: number | null;
};

export const getMyVehicles = async (): Promise<Vehicle[]> => {
	const response = await api.get<Vehicle[]>("/users/me/vehicles");
	return response.data;
};

export const getVehiclesForUser = async (
	userId: string
): Promise<Vehicle[]> => {
	const response = await api.get<Vehicle[]>(`/users/${userId}/vehicles`);
	return response.data;
};

export const getAllVehicles = async (): Promise<
	Array<Vehicle & { ownerEmail: string }>
> => {
	const response = await api.get<User[]>("/users/with-vehicles");
	return response.data.flatMap((user) =>
		(user.vehicles ?? []).map((vehicle) => ({
			...vehicle,
			ownerEmail: user.email,
		}))
	);
};

export const getVehicle = async (
	userId: string,
	vehicleId: string
): Promise<Vehicle> => {
	const response = await api.get<Vehicle>(
		`/users/${userId}/vehicles/${vehicleId}`
	);
	return response.data;
};

export const createVehicle = async (
	userId: string,
	vehicle: VehicleInput
): Promise<Vehicle> => {
	const response = await api.post<Vehicle>(
		`/users/${userId}/vehicles`,
		vehicle
	);
	return response.data;
};

export const updateVehicle = async (
	userId: string,
	vehicleId: string,
	vehicle: Partial<VehicleInput>
): Promise<Vehicle> => {
	const response = await api.patch<Vehicle>(
		`/users/${userId}/vehicles/${vehicleId}`,
		vehicle
	);
	return response.data;
};
