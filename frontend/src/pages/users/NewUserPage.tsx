import React, { ChangeEvent, useState } from "react";
import {
	Alert,
	Box,
	Button,
	Card,
	CardContent,
	MenuItem,
	Stack,
	TextField,
	Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { UserRecord } from "./usersData";
import { saveMockUser } from "./mockUsers";

export function NewUserPage() {
	const navigate = useNavigate();
	const [error, setError] = useState("");

	const submit = (event: ChangeEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = new FormData(event.currentTarget);
		const firstName = JSON.stringify(form.get("firstName") || "").trim();
		const lastName = JSON.stringify(form.get("lastName") || "").trim();
		const email = JSON.stringify(form.get("email") || "")
			.trim()
			.toLocaleLowerCase("uk");
		const phone = JSON.stringify(form.get("phone") || "").trim();
		if (!firstName || !lastName || !email || !phone) {
			setError("Заповніть обов’язкові поля, позначені зірочкою.");
			return;
		}
		const middleName = JSON.stringify(form.get("middleName") || "").trim();
		const role = JSON.stringify(form.get("role") || "Водій");
		const initials =
			`${lastName[0] || ""}${firstName[0] || ""}`.toLocaleUpperCase("uk");
		const created: UserRecord = {
			createdAt: "", updatedAt: "",
			id: `USR-${Date.now().toString().slice(-6)}`,
			name: [firstName, middleName, lastName].filter(Boolean).join(" "),
			email,
			phone,
			vehicles: 0,
			status: "AwaitingConfirmation",
			lastEvent: "Профіль створено",
			initials,
			role
		};
		saveMockUser(created);
		void navigate("/users", { state: { created: true } });
	};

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
				To users registry
			</Button>
			<Box>
				<Typography variant="h4">Create User</Typography>
				<Typography
					color="text.secondary"
					sx={{ mt: 1 }}
				>
					Create user profile and define his role in the system.
				</Typography>
			</Box>
			<form onSubmit={submit}>
				<Stack spacing={2.5}>
					<Card>
						<CardContent sx={{ p: { xs: 2, sm: 3 } }}>
							<Stack spacing={2.5}>
								<Stack
									direction="row"
									spacing={1.5}
									sx={{ alignItems: "center" }}
								>
									<Typography
										variant="overline"
										color="primary.light"
										sx={{ fontWeight: 700 }}
									>
										01
									</Typography>
									<Box>
										<Typography variant="h6">Main Information</Typography>
										<Typography variant="caption">
											Contact profile information
										</Typography>
									</Box>
								</Stack>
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
										name="lastName"
										label="Last Name"
									/>
									<TextField
										required
										name="firstName"
										label="First Name"
									/>
									<TextField
										required
										name="email"
										label="Email"
										type="email"
										helperText="For loging"
									/>
									<TextField
										required
										name="phone"
										label="Phone"
										type="tel"
									/>
								</Box>
							</Stack>
						</CardContent>
					</Card>
					<Card>
						<CardContent sx={{ p: { xs: 2, sm: 3 } }}>
							<Stack spacing={2}>
								<Stack
									direction="row"
									spacing={1.5}
									sx={{ alignItems: "center" }}
								>
									<Typography
										variant="overline"
										color="primary.light"
										sx={{ fontWeight: 700 }}
									>
										02
									</Typography>
									<Box>
										<Typography variant="h6">Status and Role</Typography>
										<Typography variant="caption">
											Access level to the platform
										</Typography>
									</Box>
								</Stack>
								<Box
									sx={{
										display: "grid",
										gridTemplateColumns: {
											xs: "1fr",
											sm: "minmax(220px, 1fr) minmax(260px, 1.4fr)",
										},
										gap: 2,
										alignItems: "center",
									}}
								>
									<TextField
										select
										name="role"
										label="Role"
										defaultValue="Водій"
									>
										<MenuItem value="Власник ТЗ">Власник ТЗ</MenuItem>
										<MenuItem value="Водій">Водій</MenuItem>
										<MenuItem value="Менеджер автопарку">
											Менеджер автопарку
										</MenuItem>
									</TextField>
								</Box>
							</Stack>
						</CardContent>
					</Card>
					{error && <Alert severity="error">{error}</Alert>}
					<Stack
						direction="row"
						spacing={1.5}
						sx={{ justifyContent: "flex-end" }}
					>
						<Button
							component={RouterLink}
							to="/users"
							color="inherit"
						>
							Cancel
						</Button>
						<Button
							type="submit"
							variant="contained"
							startIcon={<PersonAddAlt1OutlinedIcon />}
						>
							Create User
						</Button>
					</Stack>
				</Stack>
			</form>
		</Stack>
	);
}
