import { ChangeEvent, useState } from "react";
import {
	Alert,
	Box,
	Button,
	Card,
	CardContent,
	Stack,
	TextField,
	Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import axios from "axios";
import { signUp } from "../../api";
import { useAuth } from "../auth/AuthContext";

export function NewUserPage() {
	const navigate = useNavigate();
	const { refresh } = useAuth();
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	async function submit(event: ChangeEvent<HTMLFormElement>) {
		event.preventDefault();
		setError("");
		setLoading(true);
		const form = new FormData(event.currentTarget);
		const email = String(form.get("email") || "")
			.trim()
			.toLocaleLowerCase("en-US");
		const password = String(form.get("password") || "");

		try {
			await signUp(email, password);
			const authenticated = await refresh();
			if (!authenticated) {
				setError(
					"The account was created, but the session could not be refreshed. Please sign in."
				);
				return;
			}
			await navigate("/users", { replace: true, state: { created: true } });
		} catch (err) {
			if (axios.isAxiosError(err) && err.response?.status === 409) {
				setError("A user with this email address already exists.");
			} else if (axios.isAxiosError(err) && err.response?.status === 400) {
				setError(
					"Check the email and password. The password must be at least 12 characters."
				);
			} else if (axios.isAxiosError(err) && err.response?.status === 403) {
				setError("Only an administrator can create users.");
			} else {
				setError("Failed to create the account. Please try again.");
			}
		} finally {
			setLoading(false);
		}
	}

	return (
		<Stack
			spacing={3}
			sx={{ maxWidth: 760, mx: "auto" }}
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
			<Box>
				<Typography variant="h4">Create user</Typography>
				<Typography
					color="text.secondary"
					sx={{ mt: 1 }}
				>
					Create an account. A verification email will be sent to the address
					provided.
				</Typography>
			</Box>
			<form onSubmit={submit}>
				<Stack spacing={2.5}>
					<Card>
						<CardContent sx={{ p: { xs: 2, sm: 3 } }}>
							<Stack spacing={2.5}>
								<Box>
									<Typography variant="h6">Account details</Typography>
									<Typography
										variant="caption"
										color="text.secondary"
									>
										This email is used to sign in
									</Typography>
								</Box>
								<TextField
									required
									name="email"
									label="Email"
									type="email"
									autoComplete="email"
								/>
								<TextField
									required
									name="password"
									label="Password"
									type="password"
									autoComplete="new-password"
									slotProps={{ htmlInput: { minLength: 12, maxLength: 128 } }}
									helperText="At least 12 characters"
								/>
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
							disabled={loading}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							variant="contained"
							startIcon={<PersonAddAlt1OutlinedIcon />}
							disabled={loading}
						>
							{loading ? "Creating…" : "Create user"}
						</Button>
					</Stack>
				</Stack>
			</form>
		</Stack>
	);
}
