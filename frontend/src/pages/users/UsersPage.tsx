import React, { useEffect, useMemo, useState } from "react";
import {
	Alert,
	Avatar,
	Box,
	Button,
	Card,
	CardContent,
	Chip,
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
import BuildOutlinedIcon from "@mui/icons-material/BuildOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { User } from "../../types/users";
import { UserRecord, UserStatus } from "./usersData";
import { getMockUsers } from "./mockUsers";
import { getUsersWithVehicles } from "../../api/users.api";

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
	const normalizedEvent = lastEvent.toLowerCase();

	if (normalizedEvent.includes("то")) {
		return (
			<BuildOutlinedIcon
				fontSize="small"
				color="warning"
			/>
		);
	}

	if (normalizedEvent.includes("штраф")) {
		return (
			<ReceiptLongOutlinedIcon
				fontSize="small"
				color="error"
			/>
		);
	}

	return (
		<VerifiedUserOutlinedIcon
			fontSize="small"
			color="success"
		/>
	);
}
export function UsersPage() {
	const location = useLocation();
	const [users, setUsers] = useState<UserRecord[]>(() => getMockUsers());
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState("");

	useEffect(() => {
		let active = true;
		getUsersWithVehicles()
			.then((response: User[]) => {
				if (!active) return;
				setUsers([...getMockUsers(), ...response.map(toUserRecord)]);
			})
			.catch(() => {
				if (active)
					setLoadError(
						"Не вдалося завантажити користувачів. Спробуйте оновити сторінку."
					);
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
			const query = search.trim().toLocaleLowerCase("uk");
			const matchesSearch =
				!query ||
				`${user.name} ${user.email} ${user.phone} ${user.id}`
					.toLocaleLowerCase("uk")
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

	const now = new Date();

	const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
	const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

	const newUsersThisMonth = users.filter((user) => {
		const createdAt = new Date(user.createdAt);

		return createdAt >= startOfMonth && createdAt < startOfNextMonth;
	}).length;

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
				? "Email підтверджено"
				: "Очікує підтвердження email",
			initials: name
				.split(" ")
				.map((part) => part[0] ?? "")
				.join("")
				.slice(0, 2)
				.toLocaleUpperCase("uk"),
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
						01 / РЕЄСТР ОНОВЛЕНО ЩОЙНО
					</Typography>
					<Typography
						variant="h4"
						sx={{ mt: 0.5 }}
					>
						Користувачі
					</Typography>
					<Typography
						color="text.secondary"
						sx={{ mt: 0.75 }}
					>
						Управління власниками та водіями транспортних засобів
					</Typography>
				</Box>
				<Button
					component={RouterLink}
					to="/users/new"
					variant="contained"
					startIcon={<AddIcon />}
					sx={{ whiteSpace: "nowrap" }}
				>
					Create user
				</Button>
			</Box>
			{location.state?.created && (
				<Alert severity="success">
					Користувача створено. Запис збережено в локальному мок-сховищі.
				</Alert>
			)}

			<Stack
				direction="row"
				sx={{ flexWrap: "wrap", gap: 2 }}
			>
				<MetricCard
					title="All users"
					value={users.length.toString()}
					caption={`↑ ${newUsersThisMonth}% per month`}
					icon={<GroupOutlinedIcon />}
					color="#60a5fa"
				/>
				<MetricCard
					title="Active"
					value={users
						.filter((user) => user.status === "Active")
						.length.toString()}
					caption={`${(users.filter((user) => user.status === "Active").length / users.length).toFixed(1)}% of all`}
					icon={<VerifiedUserOutlinedIcon />}
					color="#34d399"
				/>
				<MetricCard
					title="З прив'язаними транспортним засобом"
					value="942"
					caption="75.4% coverage"
					icon={<DirectionsCarOutlinedIcon />}
					color="#a78bfa"
				/>
				<MetricCard
					title="Awaiting confirmation"
					value={users
						.filter(
							(user) =>
								user.status === "AwaitingConfirmation" ||
								user.lastEvent != "EmailVerification"
						)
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
						Завантаження користувачів…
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
						placeholder="Пошук за ім'ям, телефоном або email"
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
								<TableCell>Кількість ТЗ</TableCell>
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
												size="small"
												aria-label={`Переглянути ${user.name}`}
											>
												<VisibilityOutlinedIcon fontSize="small" />
											</IconButton>
											<IconButton
												size="small"
												aria-label={`Редагувати ${user.name}`}
											>
												<EditOutlinedIcon fontSize="small" />
											</IconButton>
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
											За цими умовами користувачів не знайдено
										</Typography>
										<Button
											onClick={resetFilters}
											sx={{ mt: 1 }}
										>
											Скинути фільтри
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
						Показано {filteredUsers.length ? (page - 1) * PAGE_SIZE + 1 : 0}–
						{Math.min(page * PAGE_SIZE, filteredUsers.length)} із{" "}
						{filteredUsers.length} користувачів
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
		</Stack>
	);
}
