import React from "react";
import {
	AppBar,
	Avatar,
	Box,
	InputAdornment,
	Stack,
	TextField,
	Toolbar,
	Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar/Sidebar";
import { useAuth } from "../../pages/auth/AuthContext";

export const MainLayout = () => {
	const { user } = useAuth();
	const displayName = user?.email ?? "User";
	const initials = displayName.slice(0, 2).toLocaleUpperCase("en-US");
	return (
		<Box
			sx={{
				display: "flex",
				minHeight: "100vh",
				bgcolor: "background.default",
			}}
		>
			<Sidebar />
			<Box
				sx={{
					flexGrow: 1,
					display: "flex",
					flexDirection: "column",
					minWidth: 0,
				}}
			>
				<AppBar
					position="sticky"
					color="transparent"
					sx={{ borderBottom: 1, borderColor: "divider" }}
				>
					<Toolbar sx={{ gap: 2, minHeight: "68px !important" }}>
						<TextField
							size="small"
							placeholder="Search FleetMQ"
							sx={{ width: { xs: "100%", sm: 340 } }}
							slotProps={{
								input: {
									startAdornment: (
										<InputAdornment position="start">
											<SearchIcon fontSize="medium" />
										</InputAdornment>
									),
								},
							}}
						/>
						<Box sx={{ flexGrow: 1 }} />
						<Stack
							direction="row"
							spacing={1}
							sx={{ alignItems: "center" }}
						>
							<Avatar
								sx={{
									width: 34,
									height: 34,
									bgcolor: "primary.dark",
									fontSize: 13,
								}}
							>
								{initials}
							</Avatar>
							<Typography
								variant="body2"
								sx={{ display: { xs: "none", sm: "block" } }}
							>
								{displayName}
							</Typography>
						</Stack>
					</Toolbar>
				</AppBar>
				<Box
					component="main"
					sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, overflow: "auto" }}
				>
					<Outlet />{" "}
					{/* Routes such as /vehicles and /users are rendered here */}
				</Box>
			</Box>
		</Box>
	);
};
