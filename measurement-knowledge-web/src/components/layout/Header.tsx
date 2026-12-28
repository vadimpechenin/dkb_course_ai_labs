import { AppBar, Box, Button, Chip, Toolbar, Typography } from "@mui/material";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
import LoginOutlinedIcon from "@mui/icons-material/LoginOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/authContext";
import { ROLE_LABELS, ROUTES } from "../../utils/constants";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar>
        <PrecisionManufacturingIcon sx={{ mr: 1.5 }} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="h6" noWrap>
            Интеллектуальная система выбора средств измерений
          </Typography>
        </Box>
        {user ? (
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box sx={{ textAlign: "right", display: { xs: "none", sm: "block" } }}>
              <Typography variant="body2" noWrap>
                {user.full_name}
              </Typography>
              <Typography variant="caption" noWrap sx={{ opacity: 0.85 }}>
                {ROLE_LABELS[user.role] ?? user.role}
              </Typography>
            </Box>
            <Chip
              size="small"
              label={user.username}
              variant="outlined"
              sx={{ color: "inherit", borderColor: "rgba(255,255,255,0.6)" }}
            />
            <Button
              color="inherit"
              size="small"
              startIcon={<LogoutOutlinedIcon />}
              onClick={() => {
                logout();
                navigate(ROUTES.dashboard);
              }}
            >
              Выйти
            </Button>
          </Box>
        ) : (
          <Button
            color="inherit"
            size="small"
            startIcon={<LoginOutlinedIcon />}
            onClick={() => navigate(ROUTES.login)}
          >
            Войти
          </Button>
        )}
      </Toolbar>
    </AppBar>
  );
}
