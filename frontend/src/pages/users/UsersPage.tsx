import React, { useEffect, useMemo, useState } from "react";
import {
	Alert,
	Avatar,
	Box,
	Button,
	Card,
	CardContent,
	Chip,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	FormControl,
	IconButton,
	InputAdornment,
	MenuItem,
	Pagination,
	Select,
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
import SearchIcon from "@mui/icons-material/Search";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import DirectionsCarOutlinedIcon from "@mui/icons-material/DirectionsCarOutlined";
import HourglassTopOutlinedIcon from "@mui/icons-material/HourglassTopOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { User } from "../../types/users";
import { UserRecord, UserStatus } from "./usersData";
import { deleteUser, getUsersWithVehicles } from "../../api/users.api";
import { useAuth } from "../auth/AuthContext";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";

const PAGE_SIZE = 5;

function MetricCard({
	title,
	value,
	caption,
	icon,
	color,
}: Readonly<{
	title: string;
	value: string;
	caption: string;
	icon: React.ReactNode;
	color: string;
}>) {
	return (
		<Card sx={{ flex: "1 1 205px", minWidth: 180 }}>
			<CardContent sx={{ p: "20px !important" }}>
				<Stack
					direction="row"
					sx={{ justifyContent: "space-between", alignItems: "flex-start" }}
				>
					<Box>
						<Typography variant="body2">{title}</Typography>
						<Typography
							variant="h5"
							sx={{ mt: 1, fontSize: 27 }}
						>
							{value}
						</Typography>
						<Typography variant="caption">{caption}</Typography>
					</Box>
					<Avatar
						variant="rounded"
						sx={{ bgcolor: `${color}20`, color, width: 40, height: 40 }}
					>
						{icon}
					</Avatar>
				</Stack>
			</CardContent>
		</Card>
	);
}

function statusColor(status: UserStatus): "success" | "warning" | "error" {
	if (status === "Active") return "success";
	return status === "AwaitingConfirmation" ? "warning" : "error";
}

function lastEventIcon(lastEvent: string) {
	if (lastEvent === "Email verified") {
		return (
			<VerifiedUserOutlinedIcon
				fontSize="small"
				color="success"
			/>
		);
	}

	return (
		<HourglassTopOutlinedIcon
			fontSize="small"
			color="warning"
		/>
	);
}
export function UsersPage() {
	const location = useLocation();
	const { user: currentUser } = useAuth();
	const isAdmin = currentUser?.role === "admin";
	const [deleteTarget, setDeleteTarget] = useState<UserRecord | null>(null);
	const [actionError, setActionError] = useState("");
	const [deleting, setDeleting] = useState(false);
	const [users, setUsers] = useState<UserRecord[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState("");

	useEffect(() => {
		let active = true;
		getUsersWithVehicles()
			.then((response: User[]) => {
				if (!active) return;
				setUsers(response.map(toUserRecord));
			})
			.catch(() => {
				if (active)
					setLoadError("Failed to load users. Try refreshing the page.");
			})
			.finally(() => {
				if (active) setLoading(false);
			});
		return () => {
			active = false;
		};
	}, []);
	const [search, setSearch] = useState("");
	const [status, setStatus] = useState("All");
	const [vehicleCount, setVehicleCount] = useState("All");
	const [page, setPage] = useState(1);

	const filteredUsers = useMemo(() => {
		return users.filter((user) => {
			const query = search.trim().toLocaleLowerCase("en-US");
			const matchesSearch =
				!query ||
				`${user.name} ${user.email} ${user.phone} ${user.id}`
					.toLocaleLowerCase("en-US")
					.includes(query);
			const matchesStatus = status === "All" || user.status === status;
			let matchesVehicles: boolean;

			switch (vehicleCount) {
				case "All":
					matchesVehicles = true;
					break;

				case "Without vehicle":
					matchesVehicles = user.vehicles === 0;
					break;

				case "1–2 vehicles":
					matchesVehicles = user.vehicles >= 1 && user.vehicles <= 2;
					break;

				default:
					matchesVehicles = user.vehicles >= 3;
			}
			return matchesSearch && matchesStatus && matchesVehicles;
		});
	}, [users, search, status, vehicleCount]);
	const pageCount = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
	const visibleUsers = filteredUsers.slice(
		(page - 1) * PAGE_SIZE,
		page * PAGE_SIZE
	);

	const resetFilters = () => {
		setSearch("");
		setStatus("All");
		setVehicleCount("All");
		setPage(1);
	};

	async function confirmDelete() {
		if (!deleteTarget) return;
		setDeleting(true);
		setActionError("");
		try {
			await deleteUser(deleteTarget.id);
			setUsers((current) =>
				current.filter((user) => user.id !== deleteTarget.id)
			);
			setDeleteTarget(null);
		} catch {
			setActionError(
				"Failed to delete the user. Refresh the list and try again."
			);
		} finally {
			setDeleting(false);
		}
	}

	const now = new Date();

	const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
	const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

	const newUsersThisMonth = users.filter((user) => {
		const createdAt = new Date(user.createdAt);

		return createdAt >= startOfMonth && createdAt < startOfNextMonth;
	}).length;
	const activeUsers = users.filter((user) => user.status === "Active").length;
	const usersWithVehicles = users.filter((user) => user.vehicles > 0).length;
	const activeUserPercentage = users.length
		? (activeUsers / users.length) * 100
		: 0;
	const vehicleCoveragePercentage = users.length
		? (usersWithVehicles / users.length) * 100
		: 0;

	function toUserRecord(user: User): UserRecord {
		const name = user.email.split("@")[0].replace(/[._-]+/g, " ");
		return {
			id: user.id,
			name,
			email: user.email,
			phone: "—",
			vehicles: user.vehicles?.length ?? 0,
			status: user.emailVerified ? "Active" : "AwaitingConfirmation",
			lastEvent: user.emailVerified
				? "Email verified"
				: "Email verification pending",
			initials: name
				.split(" ")
				.map((part) => part[0] ?? "")
				.join("")
				.slice(0, 2)
				.toLocaleUpperCase("en-US"),
			role: user.role.charAt(0).toUpperCase() + user.role.slice(1),
			updatedAt: user.updatedAt,
			createdAt: user.createdAt,
		};
	}

	return (
		<Stack
			spacing={3}
			sx={{ maxWidth: 1600, mx: "auto" }}
		>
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
						01 / REGISTRY UPDATED JUST NOW
					</Typography>
					<Typography
						variant="h4"
						sx={{ mt: 0.5 }}
					>
						Users
					</Typography>
					<Typography
						color="text.secondary"
						sx={{ mt: 0.75 }}
					>
						Manage vehicle owners and drivers
					</Typography>
				</Box>
				{isAdmin && (
					<Button
						component={RouterLink}
						to="/users/new"
						variant="contained"
						startIcon={<AddIcon />}
						sx={{ whiteSpace: "nowrap" }}
					>
						Create user
					</Button>
				)}
			</Box>
			{location.state?.created && (
				<Alert severity="success">
					Account created. A verification email has been sent.
				</Alert>
			)}
			{actionError && <Alert severity="error">{actionError}</Alert>}

			<Stack
				direction="row"
				sx={{ flexWrap: "wrap", gap: 2 }}
			>
				<MetricCard
					title="All users"
					value={users.length.toString()}
					caption={`${newUsersThisMonth} new this month`}
					icon={<GroupOutlinedIcon />}
					color="#60a5fa"
				/>
				<MetricCard
					title="Active"
					value={activeUsers.toString()}
					caption={`${activeUserPercentage.toFixed(1)}% of all users`}
					icon={<VerifiedUserOutlinedIcon />}
					color="#34d399"
				/>
				<MetricCard
					title="Users with vehicles"
					value={usersWithVehicles.toString()}
					caption={`${vehicleCoveragePercentage.toFixed(1)}% of all users`}
					icon={<DirectionsCarOutlinedIcon />}
					color="#a78bfa"
				/>
				<MetricCard
					title="Awaiting confirmation"
					value={users
						.filter((user) => user.status === "AwaitingConfirmation")
						.length.toString()}
					caption="Require attention"
					icon={<HourglassTopOutlinedIcon />}
					color="#fbbf24"
				/>
			</Stack>

			<Card>
				{loadError && (
					<Alert
						severity="error"
						sx={{ m: 2 }}
					>
						{loadError}
					</Alert>
				)}
				{loading && (
					<Typography
						role="status"
						sx={{ p: 2 }}
					>
						Loading users…
					</Typography>
				)}
				<Box
					sx={{
						p: 2,
						display: "flex",
						gap: 1.5,
						flexWrap: "wrap",
						alignItems: "center",
					}}
				>
					<TextField
						size="small"
						placeholder="Search by name, phone, or email"
						value={search}
						onChange={(event) => {
							setSearch(event.target.value);
							setPage(1);
						}}
						sx={{ flex: "1 1 280px" }}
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
					<FormControl
						size="small"
						sx={{ minWidth: 160 }}
					>
						<Select
							value={status}
							onChange={(event) => {
								setStatus(event.target.value);
								setPage(1);
							}}
							aria-label="Status"
						>
							<MenuItem value="All">Status: All</MenuItem>
							<MenuItem value="Active">Active</MenuItem>
							<MenuItem value="AwaitingConfirmation">
								Awaiting Confirmation
							</MenuItem>
						</Select>
					</FormControl>
					<FormControl
						size="small"
						sx={{ minWidth: 160 }}
					>
						<Select
							value={vehicleCount}
							onChange={(event) => {
								setVehicleCount(event.target.value);
								setPage(1);
							}}
							aria-label="Count Vehicles"
						>
							<MenuItem value="All">Count Vehicles: All</MenuItem>
							<MenuItem value="Without vehicle">Without vehicle</MenuItem>
							<MenuItem value="1–2 vehicles">1–2 vehicles</MenuItem>
							<MenuItem value="3+ vehicles">3+ vehicles</MenuItem>
						</Select>
					</FormControl>
					<Button
						color="inherit"
						onClick={resetFilters}
					>
						Reset
					</Button>
				</Box>
				<TableContainer sx={{ overflowX: "auto" }}>
					<Table sx={{ minWidth: 930 }}>
						<TableHead>
							<TableRow>
								<TableCell>User</TableCell>
								<TableCell>Role</TableCell>
								<TableCell>Vehicle count</TableCell>
								<TableCell>Status</TableCell>
								<TableCell>Verified Email</TableCell>
								<TableCell align="right">Actions</TableCell>
							</TableRow>
						</TableHead>
						<TableBody>
							{visibleUsers.map((user) => (
								<TableRow
									key={user.id}
									hover
								>
									<TableCell>
										<Stack
											direction="row"
											spacing={1.5}
											sx={{ alignItems: "center" }}
										>
											<Avatar
												sx={{
													width: 38,
													height: 38,
													bgcolor: "primary.dark",
													fontSize: 13,
												}}
											>
												{user.initials}
											</Avatar>
											<Box>
												<Typography
													variant="body2"
													color="text.primary"
													sx={{ fontWeight: 600 }}
												>
													{user.name}
												</Typography>
												<Typography variant="caption">{user.email}</Typography>
											</Box>
										</Stack>
									</TableCell>
									<TableCell>
										<Typography variant="caption">{user.role}</Typography>
									</TableCell>
									<TableCell>
										<Chip
											size="small"
											variant="outlined"
											icon={<DirectionsCarOutlinedIcon />}
											label={`${user.vehicles <= 1 ? user.vehicles + " vehicle" : user.vehicles + " vehicles"} `}
										/>
									</TableCell>
									<TableCell>
										<Chip
											size="small"
											color={statusColor(user.status)}
											label={user.status}
										/>
									</TableCell>
									<TableCell>
										<Stack
											direction="row"
											spacing={1}
											sx={{ alignItems: "center", color: "text.secondary" }}
										>
											{lastEventIcon(user.lastEvent)}
											<Typography variant="body2">{user.lastEvent}</Typography>
										</Stack>
									</TableCell>
									<TableCell align="right">
										<Stack
											direction="row"
											spacing={0.25}
											sx={{ justifyContent: "flex-end" }}
										>
											<IconButton
												component={RouterLink}
												to={`/users/${user.id}`}
												size="small"
												aria-label={`View ${user.name}`}
											>
												<VisibilityOutlinedIcon fontSize="small" />
											</IconButton>
											<IconButton
												component={RouterLink}
												to={`/users/${user.id}/edit`}
												size="small"
												aria-label={`Edit ${user.name}`}
											>
												<EditOutlinedIcon fontSize="small" />
											</IconButton>
											{isAdmin && currentUser?.id !== user.id && (
												<IconButton
													size="small"
													color="error"
													aria-label={`Delete ${user.name}`}
													onClick={() => setDeleteTarget(user)}
												>
													<DeleteOutlinedIcon fontSize="small" />
												</IconButton>
											)}
										</Stack>
									</TableCell>
								</TableRow>
							))}
							{visibleUsers.length === 0 && (
								<TableRow>
									<TableCell
										colSpan={6}
										align="center"
										sx={{ py: 6 }}
									>
										<Typography color="text.secondary">
											No users match these criteria
										</Typography>
										<Button
											onClick={resetFilters}
											sx={{ mt: 1 }}
										>
											Reset filters
										</Button>
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</TableContainer>
				<Stack
					direction={{ xs: "column", sm: "row" }}
					spacing={1.5}
					sx={{
						px: 2.5,
						py: 2,
						borderTop: 1,
						borderColor: "divider",
						alignItems: "center",
						justifyContent: "space-between",
					}}
				>
					<Typography variant="body2">
						Showing {filteredUsers.length ? (page - 1) * PAGE_SIZE + 1 : 0}–
						{Math.min(page * PAGE_SIZE, filteredUsers.length)} of{" "}
						{filteredUsers.length} users
					</Typography>
					<Pagination
						count={pageCount}
						page={page}
						onChange={(_, value) => setPage(value)}
						color="primary"
						size="small"
					/>
				</Stack>
			</Card>
			<Dialog
				open={Boolean(deleteTarget)}
				onClose={() => !deleting && setDeleteTarget(null)}
			>
				<DialogTitle>Delete user?</DialogTitle>
				<DialogContent>
					The account {deleteTarget?.email} will be deleted. This action cannot
					be undone.
				</DialogContent>
				<DialogActions>
					<Button
						onClick={() => setDeleteTarget(null)}
						disabled={deleting}
					>
						Cancel
					</Button>
					<Button
						color="error"
						variant="contained"
						onClick={() => void confirmDelete()}
						disabled={deleting}
						startIcon={<DeleteOutlinedIcon />}
					>
						{deleting ? "Deleting…" : "Delete"}
					</Button>
				</DialogActions>
			</Dialog>
		</Stack>
	);
}
