import {
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import StraightenOutlinedIcon from "@mui/icons-material/StraightenOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import { useLocation, useNavigate } from "react-router-dom";

import { ROUTES } from "../../utils/constants";

const SIDEBAR_WIDTH = 260;

const NAV_ITEMS = [
  { path: ROUTES.dashboard, label: "Главная", icon: <DashboardOutlinedIcon /> },
  { path: ROUTES.expert, label: "Экспертный подбор", icon: <ExploreOutlinedIcon /> },
  { path: ROUTES.parts, label: "Детали", icon: <CategoryOutlinedIcon /> },
  { path: ROUTES.devices, label: "Средства измерений", icon: <StraightenOutlinedIcon /> },
  { path: ROUTES.knowledge, label: "База знаний", icon: <MenuBookOutlinedIcon /> },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: SIDEBAR_WIDTH,
          boxSizing: "border-box",
        },
      }}
    >
      <Toolbar />
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ px: 2, pt: 1.5, pb: 0.5, letterSpacing: 0.6 }}
      >
        Разделы системы
      </Typography>
      <Divider />
      <List sx={{ pt: 1 }}>
        {NAV_ITEMS.map((item) => {
          const selected =
            item.path === ROUTES.dashboard
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);
          return (
            <ListItemButton
              key={item.path}
              selected={selected}
              onClick={() => navigate(item.path)}
              sx={{ mx: 1, borderRadius: 2, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          );
        })}
      </List>
    </Drawer>
  );
}
