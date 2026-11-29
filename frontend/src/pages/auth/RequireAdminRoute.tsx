import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

export function RequireAdminRoute() {
	const { status, user } = useAuth();

	if (status === "loading") {
		return <div>Checking session…</div>;
	}

	if (user?.role !== "admin") {
		return (
			<Navigate
				to="/users"
				replace
			/>
		);
	}

	return <Outlet />;
}
