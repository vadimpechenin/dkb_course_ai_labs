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
import ScienceOutlinedIcon from "@mui/icons-material/ScienceOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import PeopleOutlineIcon from "@mui/icons-material/PeopleOutlined";
import ManageAccountsOutlinedIcon from "@mui/icons-material/ManageAccountsOutlined";
import type { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/authContext";
import type { UserRole } from "../../types/auth";
import { ROUTES } from "../../utils/constants";

const SIDEBAR_WIDTH = 260;

interface NavItem {
  path: string;
  label: string;
  icon: ReactNode;
  roles?: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { path: ROUTES.dashboard, label: "Главная", icon: <DashboardOutlinedIcon /> },
  { path: ROUTES.expert, label: "Экспертный подбор", icon: <ExploreOutlinedIcon /> },
  { path: ROUTES.parts, label: "Детали", icon: <CategoryOutlinedIcon /> },
  { path: ROUTES.devices, label: "Средства измерений", icon: <StraightenOutlinedIcon /> },
  { path: ROUTES.knowledge, label: "База знаний", icon: <MenuBookOutlinedIcon /> },
];

const LAB_ITEMS: NavItem[] = [
  {
    path: ROUTES.labTasks,
    label: "Лабораторные задания",
    icon: <ScienceOutlinedIcon />,
  },
  {
    path: ROUTES.labAttempts,
    label: "Попытки",
    icon: <AssignmentOutlinedIcon />,
  },
  {
    path: ROUTES.labStudents,
    label: "Студенты",
    icon: <PeopleOutlineIcon />,
    roles: ["TEACHER", "ADMIN"],
  },
  {
    path: ROUTES.labUsers,
    label: "Пользователи",
    icon: <ManageAccountsOutlinedIcon />,
    roles: ["ADMIN"],
  },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const renderItem = (item: NavItem) => {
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
  };

  const attemptsLabel =
    user?.role === "STUDENT" ? "Мои попытки" : "Попытки студентов";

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
      <List sx={{ pt: 1 }}>{NAV_ITEMS.map(renderItem)}</List>

      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ px: 2, pt: 1.5, pb: 0.5, letterSpacing: 0.6 }}
      >
        Учебный модуль
      </Typography>
      <Divider />
      <List sx={{ pt: 1 }}>
        {LAB_ITEMS.filter(
          (item) => !item.roles || (user && item.roles.includes(user.role))
        ).map((item) =>
          renderItem({
            ...item,
            label:
              item.path === ROUTES.labAttempts
                ? attemptsLabel
                : item.label,
            icon:
              item.path === ROUTES.labAttempts && user?.role === "STUDENT"
                ? <HistoryOutlinedIcon />
                : item.icon,
          })
        )}
      </List>
      {!user && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ px: 2, pb: 2 }}
        >
          Войдите, чтобы открыть задания и попытки.
        </Typography>
      )}
    </Drawer>
  );
}
