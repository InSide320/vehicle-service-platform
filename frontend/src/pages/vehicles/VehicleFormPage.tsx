import { FormEvent, useEffect, useState } from "react";
import {
	Alert,
	Box,
	Button,
	Card,
	CardContent,
	CircularProgress,
	MenuItem,
	Stack,
	TextField,
	Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import {
	createVehicle,
	getVehicle,
	updateVehicle,
} from "../../api/vehicles.api";
import { getUsers } from "../../api";
import { User } from "../../types/users";
import { useAuth } from "../auth/AuthContext";

export function VehicleFormPage({
	mode,
}: Readonly<{ mode: "create" | "edit" }>) {
	const { userId = "", vehicleId = "" } = useParams();
	const { user: currentUser } = useAuth();
	const isAdmin = currentUser?.role === "admin";
	const editing = mode === "edit";
	const navigate = useNavigate();
	const [make, setMake] = useState("");
	const [model, setModel] = useState("");
	const [year, setYear] = useState("");
	const [ownerId, setOwnerId] = useState(currentUser?.id ?? "");
	const [users, setUsers] = useState<User[]>([]);
	const [loading, setLoading] = useState(editing);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		let active = true;
		const requests: Promise<unknown>[] = [];
		if (isAdmin && !editing)
			requests.push(
				getUsers()
					.then((items) => {
						if (active) setUsers(items);
					})
					.catch(() => {
						if (active) setError("Failed to load the owner list.");
					})
			);
		if (editing)
			requests.push(
				getVehicle(userId, vehicleId)
					.then((vehicle) => {
						if (!active) return;
						setMake(vehicle.make);
						setModel(vehicle.model);
						setYear(vehicle.year?.toString() ?? "");
						setOwnerId(vehicle.userId);
					})
					.catch(() => {
						if (active) setError("Failed to load vehicle.");
					})
					.finally(() => {
						if (active) setLoading(false);
					})
			);
		return () => {
			active = false;
		};
	}, [isAdmin, editing, userId, vehicleId]);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError("");
		setSaving(true);
		const details = {
			make: make.trim(),
			model: model.trim(),
			year: year ? Number(year) : null,
		};
		try {
			if (editing) await updateVehicle(userId, vehicleId, details);
			else await createVehicle(isAdmin ? ownerId : currentUser!.id, details);
			await navigate("/vehicles", { replace: true, state: { saved: true } });
		} catch {
			setError("Failed to save the vehicle. Check the details and try again.");
		} finally {
			setSaving(false);
		}
	}

	if (!editing && !currentUser)
		return <CircularProgress aria-label="Loading account" />;
	if (editing && loading)
		return <CircularProgress aria-label="Loading vehicle" />;
	if (editing && !isAdmin && userId !== currentUser?.id)
		return (
			<Alert severity="error">
				Only an administrator can edit another user’s vehicle.
			</Alert>
		);
	return (
		<Stack
			spacing={3}
			sx={{ maxWidth: 900, mx: "auto" }}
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
			<Box>
				<Typography variant="h4">
					{editing ? "Edit vehicle" : "Add vehicle"}
				</Typography>
				<Typography
					color="text.secondary"
					sx={{ mt: 1 }}
				>
					{isAdmin
						? "Enter the details and select the vehicle owner."
						: "Add a vehicle to your profile."}
				</Typography>
			</Box>
			<Card
				component="form"
				onSubmit={submit}
			>
				<CardContent>
					<Stack spacing={2.5}>
						<Typography variant="h6">Basic information</Typography>
						<Box
							sx={{
								display: "grid",
								gridTemplateColumns: {
									xs: "1fr",
									sm: "repeat(2, minmax(0, 1fr))",
								},
								gap: 2,
							}}
						>
							<TextField
								required
								label="Make"
								value={make}
								onChange={(event) => setMake(event.target.value)}
								slotProps={{ htmlInput: { maxLength: 80 } }}
							/>
							<TextField
								required
								label="Model"
								value={model}
								onChange={(event) => setModel(event.target.value)}
								slotProps={{ htmlInput: { maxLength: 80 } }}
							/>
							<TextField
								label="Model year"
								type="number"
								value={year}
								onChange={(event) => setYear(event.target.value)}
								slotProps={{
									htmlInput: { min: 1886, max: new Date().getFullYear() + 1 },
								}}
							/>
							{isAdmin && !editing && (
								<TextField
									select
									required
									label="Owner"
									value={ownerId}
									onChange={(event) => setOwnerId(event.target.value)}
								>
									{users.map((owner) => (
										<MenuItem
											key={owner.id}
											value={owner.id}
										>
											{owner.email}
										</MenuItem>
									))}
								</TextField>
							)}
						</Box>
						{error && <Alert severity="error">{error}</Alert>}
						<Stack
							direction="row"
							spacing={1.5}
							sx={{ justifyContent: "flex-end" }}
						>
							<Button
								component={RouterLink}
								to="/vehicles"
								color="inherit"
							>
								Cancel
							</Button>
							<Button
								type="submit"
								variant="contained"
								disabled={saving || (!editing && isAdmin && !ownerId)}
								startIcon={<SaveOutlinedIcon />}
							>
								{saving ? "Saving…" : "Save"}
							</Button>
						</Stack>
					</Stack>
				</CardContent>
			</Card>
		</Stack>
	);
}
