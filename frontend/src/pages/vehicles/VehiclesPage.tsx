import { useEffect, useMemo, useState } from "react";
import {
	Alert,
	Avatar,
	Box,
	Button,
	Card,
	CardContent,
	Chip,
	CircularProgress,
	IconButton,
	InputAdornment,
	Stack,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	TextField,
	Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { getAllVehicles, getMyVehicles } from "../../api/vehicles.api";
import { Vehicle } from "../../types/users";

type VehicleRow = Vehicle & { ownerEmail?: string };

export function VehiclesPage() {
	const { user } = useAuth();
	const location = useLocation();
	const isAdmin = user?.role === "admin";
	const [vehicles, setVehicles] = useState<VehicleRow[]>([]);
	const [query, setQuery] = useState("");
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	useEffect(() => {
		let active = true;
		const request = isAdmin ? getAllVehicles() : getMyVehicles();
		request
			.then((items) => {
				if (active) setVehicles(items);
			})
			.catch(() => {
				if (active) setError("Failed to load vehicles.");
			})
			.finally(() => {
				if (active) setLoading(false);
			});
		return () => {
			active = false;
		};
	}, [isAdmin]);

	const filtered = useMemo(() => {
		const normalized = query.trim().toLocaleLowerCase("en-US");
		return vehicles.filter(
			(vehicle) =>
				!normalized ||
				`${vehicle.make} ${vehicle.model} ${vehicle.year ?? ""} ${vehicle.ownerEmail ?? ""}`
					.toLocaleLowerCase("en-US")
					.includes(normalized)
		);
	}, [vehicles, query]);

	return (
		<Stack
			spacing={3}
			sx={{ maxWidth: 1600, mx: "auto" }}
		>
			{location.state?.saved && (
				<Alert severity="success">Vehicle saved.</Alert>
			)}
			<Box
				sx={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: { xs: "flex-start", sm: "center" },
					gap: 2,
					flexDirection: { xs: "column", sm: "row" },
				}}
			>
				<Box>
					<Typography
						variant="overline"
						color="primary.light"
						sx={{ letterSpacing: ".12em", fontWeight: 700 }}
					>
						02 / FLEET
					</Typography>
					<Typography
						variant="h4"
						sx={{ mt: 0.5 }}
					>
						Vehicles
					</Typography>
					<Typography
						color="text.secondary"
						sx={{ mt: 0.75 }}
					>
						{isAdmin ? "Fleet registry for all users" : "Your vehicles"}
					</Typography>
				</Box>
				<Button
					component={RouterLink}
					to="/vehicles/new"
					variant="contained"
					startIcon={<AddIcon />}
				>
					Add vehicle
				</Button>
			</Box>
			<Stack
				direction="row"
				sx={{ flexWrap: "wrap", gap: 2 }}
			>
				<Card sx={{ flex: "1 1 205px", minWidth: 180 }}>
					<CardContent>
						<Stack
							direction="row"
							sx={{ justifyContent: "space-between", alignItems: "center" }}
						>
							<Box>
								<Typography variant="body2">
									{isAdmin ? "Total vehicles" : "My vehicles"}
								</Typography>
								<Typography
									variant="h5"
									sx={{ mt: 1 }}
								>
									{vehicles.length}
								</Typography>
							</Box>
							<Avatar
								variant="rounded"
								sx={{ bgcolor: "primary.main", color: "primary.contrastText" }}
							>
								<DirectionsCarOutlinedIcon />
							</Avatar>
						</Stack>
					</CardContent>
				</Card>
				<Card sx={{ flex: "1 1 205px", minWidth: 180 }}>
					<CardContent>
						<Typography variant="body2">With model year</Typography>
						<Typography
							variant="h5"
							sx={{ mt: 1 }}
						>
							{vehicles.filter((vehicle) => vehicle.year).length}
						</Typography>
						<Typography variant="caption">Model year is provided</Typography>
					</CardContent>
				</Card>
			</Stack>
			<Card>
				{error && (
					<Alert
						severity="error"
						sx={{ m: 2 }}
					>
						{error}
					</Alert>
				)}
				<Box sx={{ p: 2 }}>
					<TextField
						size="small"
						placeholder="Search by make, model, or owner"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						sx={{ width: { xs: "100%", sm: 420 } }}
						slotProps={{
							input: {
								startAdornment: (
									<InputAdornment position="start">
										<SearchIcon fontSize="small" />
									</InputAdornment>
								),
							},
						}}
					/>
				</Box>
				{loading ? (
					<Box sx={{ display: "flex", justifyContent: "center", p: 5 }}>
						<CircularProgress aria-label="Loading vehicle" />
					</Box>
				) : (
					<TableContainer sx={{ overflowX: "auto" }}>
						<Table sx={{ minWidth: 760 }}>
							<TableHead>
								<TableRow>
									<TableCell>Vehicle</TableCell>
									<TableCell>Year</TableCell>
									{isAdmin && <TableCell>Owner</TableCell>}
									<TableCell>Added</TableCell>
									<TableCell align="right">Actions</TableCell>
								</TableRow>
							</TableHead>
							<TableBody>
								{filtered.map((vehicle) => (
									<TableRow
										key={vehicle.id}
										hover
									>
										<TableCell>
											<Stack
												direction="row"
												spacing={1.5}
												sx={{ alignItems: "center" }}
											>
												<Avatar
													variant="rounded"
													sx={{
														bgcolor: "primary.main",
														color: "primary.contrastText",
														width: 38,
														height: 38,
													}}
												>
													<DirectionsCarOutlinedIcon fontSize="small" />
												</Avatar>
												<Box>
													<Typography
														variant="body2"
														sx={{ fontWeight: 600 }}
													>
														{vehicle.make} {vehicle.model}
													</Typography>
													<Typography variant="caption">
														ID: {vehicle.id}
													</Typography>
												</Box>
											</Stack>
										</TableCell>
										<TableCell>{vehicle.year ?? "—"}</TableCell>
										{isAdmin && (
											<TableCell>{vehicle.ownerEmail ?? "—"}</TableCell>
										)}
										<TableCell>
											{new Date(vehicle.createdAt).toLocaleDateString("en-US")}
										</TableCell>
										<TableCell align="right">
											<Stack
												direction="row"
												spacing={0.25}
												sx={{ justifyContent: "flex-end" }}
											>
												<IconButton
													component={RouterLink}
													to={`/vehicles/${vehicle.userId}/${vehicle.id}`}
													size="small"
													aria-label={`View ${vehicle.make} ${vehicle.model}`}
												>
													<VisibilityOutlinedIcon fontSize="small" />
												</IconButton>
												<IconButton
													component={RouterLink}
													to={`/vehicles/${vehicle.userId}/${vehicle.id}/edit`}
													size="small"
													aria-label={`Edit ${vehicle.make} ${vehicle.model}`}
												>
													<EditOutlinedIcon fontSize="small" />
												</IconButton>
											</Stack>
										</TableCell>
									</TableRow>
								))}
								{filtered.length === 0 && (
									<TableRow>
										<TableCell
											colSpan={isAdmin ? 5 : 4}
											align="center"
											sx={{ py: 6 }}
										>
											<Typography color="text.secondary">
												{vehicles.length
													? "No vehicles match this search"
													: "No vehicles yet"}
											</Typography>
											<Button
												component={RouterLink}
												to="/vehicles/new"
												sx={{ mt: 1 }}
											>
												Add your first vehicle
											</Button>
										</TableCell>
									</TableRow>
								)}
							</TableBody>
						</Table>
					</TableContainer>
				)}
				{!loading && (
					<Box sx={{ px: 2.5, py: 2, borderTop: 1, borderColor: "divider" }}>
						<Chip
							size="small"
							variant="outlined"
							label={`Showing ${filtered.length} of ${vehicles.length}`}
						/>
					</Box>
				)}
			</Card>
		</Stack>
	);
}
