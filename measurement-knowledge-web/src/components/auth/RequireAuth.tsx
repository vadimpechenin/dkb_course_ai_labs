import { Link as RouterLink, Navigate, Outlet, useLocation } from "react-router-dom";
import { Alert, Box, Button } from "@mui/material";

import { useAuth } from "../../context/authContext";
import type { UserRole } from "../../types/auth";
import { ROUTES } from "../../utils/constants";
import Loading from "../common/Loading";

interface RequireAuthProps {
  roles?: UserRole[];
}

export default function RequireAuth({ roles }: RequireAuthProps) {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return <Loading message="Проверка авторизации..." />;
  }

  if (!user) {
    return (
      <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />
    );
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <Box>
        <Alert
          severity="warning"
          action={
            <Button component={RouterLink} to={ROUTES.dashboard} color="inherit" size="small">
              На главную
            </Button>
          }
        >
          Недостаточно прав для просмотра этого раздела
        </Alert>
      </Box>
    );
  }

  return <Outlet />;
}
