import { Box, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";

import { ROUTES } from "../utils/constants";

export default function NotFoundPage() {
  return (
    <Box sx={{ textAlign: "center", py: 10 }}>
      <Typography variant="h3" gutterBottom>
        404
      </Typography>
      <Typography variant="h6" color="text.secondary" gutterBottom>
        Страница не найдена
      </Typography>
      <Button component={Link} to={ROUTES.dashboard} variant="contained" sx={{ mt: 2 }}>
        На главную
      </Button>
    </Box>
  );
}
