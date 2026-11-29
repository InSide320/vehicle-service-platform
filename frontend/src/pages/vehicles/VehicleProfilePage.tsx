import { useEffect, useState } from "react";
import {
	Alert,
	Box,
	Button,
	Card,
	CardContent,
	Chip,
	CircularProgress,
	Stack,
	Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { Link as RouterLink, useParams } from "react-router-dom";
import { getVehicle } from "../../api/vehicles.api";
import { Vehicle } from "../../types/users";
import { useAuth } from "../auth/AuthContext";

export function VehicleProfilePage() {
	const { userId = "", vehicleId = "" } = useParams();
	const { user } = useAuth();
	const [vehicle, setVehicle] = useState<Vehicle | null>(null);
	const [error, setError] = useState("");
	useEffect(() => {
		let active = true;
		getVehicle(userId, vehicleId)
			.then((value) => {
				if (active) setVehicle(value);
			})
			.catch(() => {
				if (active) setError("Failed to load vehicle.");
			});
		return () => {
			active = false;
		};
	}, [userId, vehicleId]);
	if (error) return <Alert severity="error">{error}</Alert>;
	if (!vehicle) return <CircularProgress aria-label="Loading vehicle" />;
	return (
		<Stack
			spacing={3}
			sx={{ maxWidth: 1050, mx: "auto" }}
		>
			<Button
				component={RouterLink}
				to="/vehicles"
				startIcon={<ArrowBackIcon />}
				color="inherit"
				sx={{ alignSelf: "flex-start" }}
			>
				Back to vehicles
			</Button>
			<Card>
				<CardContent>
					<Stack
						direction={{ xs: "column", sm: "row" }}
						spacing={2}
						sx={{ alignItems: { sm: "center" } }}
					>
						<Box
							sx={{
								width: 64,
								height: 64,
								borderRadius: 2,
								display: "grid",
								placeItems: "center",
								bgcolor: "primary.main",
								color: "primary.contrastText",
							}}
						>
							<DirectionsCarOutlinedIcon sx={{ fontSize: 36 }} />
						</Box>
						<Box sx={{ flex: 1 }}>
							<Typography variant="h4">
								{vehicle.make} {vehicle.model}
							</Typography>
							<Typography color="text.secondary">ID: {vehicle.id}</Typography>
						</Box>
						<Chip
							label={vehicle.year ?? "Year not provided"}
							variant="outlined"
						/>
						{(user?.role === "admin" || user?.id === vehicle.userId) && (
							<Button
								component={RouterLink}
								to={`/vehicles/${userId}/${vehicle.id}/edit`}
								variant="contained"
								startIcon={<EditOutlinedIcon />}
							>
								Edit
							</Button>
						)}
					</Stack>
				</CardContent>
			</Card>
			<Card>
				<CardContent>
					<Typography
						variant="h6"
						gutterBottom
					>
						Vehicle information
					</Typography>
					<Stack spacing={1}>
						<Typography>
							<strong>Make:</strong> {vehicle.make}
						</Typography>
						<Typography>
							<strong>Model:</strong> {vehicle.model}
						</Typography>
						<Typography>
							<strong>Model year:</strong> {vehicle.year ?? "Not provided"}
						</Typography>
						<Typography>
							<strong>Added:</strong>{" "}
							{new Date(vehicle.createdAt).toLocaleString("en-US")}
						</Typography>
						<Typography>
							<strong>Updated:</strong>{" "}
							{vehicle.updatedAt
								? new Date(vehicle.updatedAt).toLocaleString("en-US")
								: "Not updated yet"}
						</Typography>
					</Stack>
				</CardContent>
			</Card>
		</Stack>
	);
}
