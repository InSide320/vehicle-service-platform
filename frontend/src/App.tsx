import React from "react";
import { MainLayout } from "./components/layout/MainLayout";
import { Navigate, Route, Routes } from "react-router-dom";
import { UsersPage } from "./pages/users/UsersPage";
import { VehiclesPage } from "./pages/vehicles/VehiclesPage";
import { NewUserPage } from "./pages/users/NewUserPage";
import { UserProfilePage } from "./pages/users/UserProfilePage";
import { EditUserPage } from "./pages/users/EditUserPage";
import { VehicleFormPage } from "./pages/vehicles/VehicleFormPage";
import { VehicleProfilePage } from "./pages/vehicles/VehicleProfilePage";
import { GuestOnlyRoute } from "./pages/auth/GuestOnlyRoute";
import { RequireAuthRoute } from "./pages/auth/RequireAuthRoute";
import { RequireAdminRoute } from "./pages/auth/RequireAdminRoute";
import { NotFoundPage } from "./pages/NotFoundPage";

export default function App() {
	return (
		<Routes>
			<Route
				path="login"
				element={<GuestOnlyRoute />}
			/>
			<Route element={<RequireAuthRoute />}>
				<Route element={<MainLayout />}>
					<Route
						index
						element={
							<Navigate
								to="/users"
								replace
							/>
						}
					/>
					<Route
						path="users"
						element={<UsersPage />}
					/>
					<Route
						path="vehicles"
						element={<VehiclesPage />}
					/>
					<Route
						path="notifications"
						element={null}
					/>
					<Route element={<RequireAdminRoute />}>
						<Route
							path="users/new"
							element={<NewUserPage />}
						/>
					</Route>
					<Route
						path="users/:id/edit"
						element={<EditUserPage />}
					/>
					<Route
						path="users/:id"
						element={<UserProfilePage />}
					/>
					<Route
						path="vehicles/new"
						element={<VehicleFormPage mode="create" />}
					/>
					<Route
						path="vehicles/:userId/:vehicleId/edit"
						element={<VehicleFormPage mode="edit" />}
					/>
					<Route
						path="vehicles/:userId/:vehicleId"
						element={<VehicleProfilePage />}
					/>
					<Route
						path="*"
						element={<NotFoundPage />}
					/>
				</Route>
			</Route>
		</Routes>
	);
}
