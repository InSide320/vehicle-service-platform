import { ChangeEvent, useState } from "react";
import {
	Alert,
	Box,
	Button,
	Paper,
	TextField,
	Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { signIn } from "../../api/";
import { useAuth } from "./AuthContext";

export function LoginPage() {
	const navigate = useNavigate();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);
	const {refresh} = useAuth();

	async function handleSubmit(event: ChangeEvent<HTMLFormElement>) {
		event.preventDefault();
		setError("");
		setLoading(true);

		try {
			const result = await signIn(email, password);

			if (!result.ok) {
				setError("Incorrect email or password");
				return;
			}

			const authenticated = await refresh();

			if (!authenticated) {
				setError("Failed to sign in. Please try again.");
				return;
			}

			await navigate("/users", { replace: true });
		} catch (err) {
			if (axios.isAxiosError(err) && err.response?.status === 401) {
				setError("Incorrect email or password.");
			} else {
				setError("Failed to sign in. Please try again.");
			}
		} finally {
			setLoading(false);
		}
	}

	return (
		<Box sx={{ maxWidth: 420, mx: "auto", mt: 8 }}>
			<Paper
				component="form"
				onSubmit={handleSubmit}
				sx={{ p: 4 }}
			>
				<Typography
					variant="h5"
					component="h1"
					sx={{ mb: 3 }}
				>
					Sign in
				</Typography>

				{error && (
					<Alert
						severity="error"
						sx={{ mb: 2 }}
					>
						{error}
					</Alert>
				)}

				<TextField
					label="Email address"
					type="email"
					autoComplete="email"
					value={email}
					onChange={(event) => setEmail(event.target.value)}
					required
					fullWidth
					margin="normal"
				/>

				<TextField
					label="Password"
					type="password"
					autoComplete="current-password"
					value={password}
					onChange={(event) => setPassword(event.target.value)}
					required
					fullWidth
					margin="normal"
				/>

				<Button
					type="submit"
					variant="contained"
					fullWidth
					disabled={loading}
					sx={{ mt: 2 }}
				>
					{loading ? "Sign in..." : "Sign in"}
				</Button>
			</Paper>
		</Box>
	);
}
