import { useEffect, useState } from "react";
import {
	Alert,
	Avatar,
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
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import { Link as RouterLink, useParams } from "react-router-dom";
import { getUser } from "../../api/users.api";
import { User } from "../../types/users";

export function UserProfilePage() {
	const { id = "" } = useParams();
	const [user, setUser] = useState<User | null>(null);
	const [error, setError] = useState("");
	useEffect(() => {
		let active = true;
		getUser(id)
			.then((value) => {
				if (active) setUser(value);
			})
			.catch(() => {
				if (active) setError("Failed to load the user profile.");
			});
		return () => {
			active = false;
		};
	}, [id]);

	if (error) return <Alert severity="error">{error}</Alert>;
	if (!user) return <CircularProgress aria-label="Loading profile" />;
	const name = user.email.split("@")[0].replace(/[._-]+/g, " ");
	return (
		<Stack
			spacing={3}
			sx={{ maxWidth: 1050, mx: "auto" }}
		>
			<Button
				component={RouterLink}
				to="/users"
				startIcon={<ArrowBackIcon />}
				color="inherit"
				sx={{ alignSelf: "flex-start" }}
			>
				Back to users
			</Button>
			<Card>
				<CardContent sx={{ p: { xs: 2, sm: 3 } }}>
					<Stack
						direction={{ xs: "column", sm: "row" }}
						spacing={2}
						sx={{ alignItems: { sm: "center" } }}
					>
						<Avatar sx={{ width: 64, height: 64, bgcolor: "primary.dark" }}>
							{name.slice(0, 2).toUpperCase()}
						</Avatar>
						<Box sx={{ flex: 1 }}>
							<Typography variant="h4">{name}</Typography>
							<Typography color="text.secondary">ID: {user.id}</Typography>
						</Box>
						<Chip
							color={user.emailVerified ? "success" : "warning"}
							label={user.emailVerified ? "Active" : "Pending verification"}
						/>
						<Button
							component={RouterLink}
							to={`/users/${user.id}/edit`}
							variant="contained"
							startIcon={<EditOutlinedIcon />}
						>
							Edit profile
						</Button>
					</Stack>
				</CardContent>
			</Card>
			<Card>
				<CardContent>
					<Typography
						variant="h6"
						gutterBottom
					>
						Basic information
					</Typography>
					<Stack spacing={1}>
						<Typography>
							<strong>Email address:</strong> {user.email}
						</Typography>
						<Typography>
							<strong>Role:</strong> {user.role}
						</Typography>
						<Typography>
							<strong>Created:</strong>{" "}
							{new Date(user.createdAt).toLocaleString("en-US")}
						</Typography>
						<Typography>
							<strong>Updated:</strong>{" "}
							{user.updatedAt
								? new Date(user.updatedAt).toLocaleString("en-US")
								: "Not updated yet"}
						</Typography>
					</Stack>
				</CardContent>
			</Card>
			<Card>
				<CardContent>
					<Stack
						direction="row"
						spacing={1}
						sx={{ alignItems: "center" }}
					>
						<DirectionsCarOutlinedIcon color="primary" />
						<Typography variant="h6">
							Associated vehicles ({user.vehicles?.length ?? 0})
						</Typography>
					</Stack>
					{user.vehicles?.length ? (
						<Stack
							spacing={1}
							sx={{ mt: 2 }}
						>
							{user.vehicles.map((vehicle) => (
								<Box
									key={vehicle.id}
									sx={{
										p: 1.5,
										border: 1,
										borderColor: "divider",
										borderRadius: 1,
									}}
								>
									<Typography sx={{ fontWeight: 600 }}>
										{vehicle.make} {vehicle.model}{" "}
										{vehicle.year ? `(${vehicle.year})` : ""}
									</Typography>
									<Typography
										variant="body2"
										color="text.secondary"
									>
										Added{" "}
										{new Date(vehicle.createdAt).toLocaleDateString("en-US")}
									</Typography>
								</Box>
							))}
						</Stack>
					) : (
						<Typography
							sx={{ mt: 1 }}
							color="text.secondary"
						>
							No vehicles are associated with this user yet.
						</Typography>
					)}
				</CardContent>
			</Card>
		</Stack>
	);
}
