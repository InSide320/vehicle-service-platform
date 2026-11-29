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
import { getUser, updateUserEmail, updateUserRole } from "../../api/users.api";
import { useAuth } from "../auth/AuthContext";
import { Role, User } from "../../types/users";

export function EditUserPage() {
	const { id = "" } = useParams();
	const navigate = useNavigate();
	const { user: currentUser, refresh } = useAuth();
	const isAdmin = currentUser?.role === "admin";
	const isSelf = currentUser?.id === id;
	const [user, setUser] = useState<User | null>(null);
	const [email, setEmail] = useState("");
	const [role, setRole] = useState<Role>("user");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);
	useEffect(() => {
		let active = true;
		getUser(id)
			.then((value) => {
				if (active) {
					setUser(value);
					setEmail(value.email);
					setRole(value.role);
				}
			})
			.catch(() => {
				if (active) setError("Failed to load user.");
			});
		return () => {
			active = false;
		};
	}, [id]);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!user) return;
		setError("");
		setSaving(true);
		try {
			if (email.trim().toLowerCase() !== user.email.toLowerCase()) {
				await updateUserEmail(id, email.trim());
				if (isSelf) await refresh();
			}
			if (isAdmin && !isSelf && role !== user.role)
				await updateUserRole(id, role);
			await navigate(`/users/${id}`, {
				replace: true,
				state: { updated: true },
			});
		} catch {
			setError("Failed to save changes. Check the details and try again.");
		} finally {
			setSaving(false);
		}
	}
	if (!user && error) return <Alert severity="error">{error}</Alert>;
	if (!user) return <CircularProgress aria-label="Loading user" />;
	if (!isSelf && !isAdmin)
		return (
			<Alert severity="error">
				Only an administrator can edit other users.
			</Alert>
		);
	return (
		<Stack
			spacing={3}
			sx={{ maxWidth: 820, mx: "auto" }}
		>
			<Button
				component={RouterLink}
				to={`/users/${id}`}
				startIcon={<ArrowBackIcon />}
				color="inherit"
				sx={{ alignSelf: "flex-start" }}
			>
				Back to profile
			</Button>
			<Box>
				<Typography variant="h4">Edit user</Typography>
				<Typography
					color="text.secondary"
					sx={{ mt: 1 }}
				>
					{user?.email}
				</Typography>
			</Box>
			<Card
				component="form"
				onSubmit={submit}
			>
				<CardContent>
					<Stack spacing={2.5}>
						<Typography variant="h6">Basic information</Typography>
						<TextField
							required
							type="email"
							label="Email address"
							value={email}
							onChange={(event) => setEmail(event.target.value)}
							fullWidth
						/>
						<Typography
							variant="body2"
							color="text.secondary"
						>
							After changing their email, the user must verify the new address.
						</Typography>
						{isAdmin && !isSelf ? (
							<TextField
								select
								label="Role"
								value={role}
								onChange={(event) => setRole(event.target.value as Role)}
								fullWidth
							>
								<MenuItem value="guest">Guest</MenuItem>
								<MenuItem value="user">User</MenuItem>
								<MenuItem value="admin">Administrator</MenuItem>
							</TextField>
						) : (
							isSelf && (
								<Alert severity="info">You cannot change your own role.</Alert>
							)
						)}
						{error && <Alert severity="error">{error}</Alert>}
						<Stack
							direction="row"
							spacing={1.5}
							sx={{ justifyContent: "flex-end" }}
						>
							<Button
								component={RouterLink}
								to={`/users/${id}`}
								color="inherit"
							>
								Cancel
							</Button>
							<Button
								type="submit"
								variant="contained"
								disabled={saving}
								startIcon={<SaveOutlinedIcon />}
							>
								{saving ? "Saving…" : "Save changes"}
							</Button>
						</Stack>
					</Stack>
				</CardContent>
			</Card>
		</Stack>
	);
}
