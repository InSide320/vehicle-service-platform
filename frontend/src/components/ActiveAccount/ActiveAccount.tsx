import { Box, FormControlLabel, Switch, Typography } from "@mui/material";
import { useState } from "react";

export const ActiveAccount = () => {
	const [active, setActive] = useState(true);

	return (
		<FormControlLabel
			control={
				<Switch
					checked={active}
					onChange={(event) => setActive(event.target.checked)}
				/>
			}
			label={
				<Box>
					<Typography
						variant="body2"
						color="text.primary"
					>
						Active account
					</Typography>
					<Typography variant="caption">
						Access to the system is allowed
					</Typography>
				</Box>
			}
		/>
	);
};
