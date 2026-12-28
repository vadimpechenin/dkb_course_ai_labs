import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  Switch,
  TextField,
} from "@mui/material";

import { getErrorMessage } from "../../api/client";
import { createUser, updateUser } from "../../api/users";
import type { User, UserRole } from "../../types/auth";
import { ROLE_LABELS } from "../../utils/constants";

interface UserFormDialogProps {
  open: boolean;
  user: User | null;
  onClose: () => void;
  onSaved: (user: User) => void;
}

const ROLES: UserRole[] = ["STUDENT", "TEACHER", "ADMIN"];

export default function UserFormDialog({
  open,
  user,
  onClose,
  onSaved,
}: UserFormDialogProps) {
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<UserRole>("STUDENT");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    setUsername(user?.username ?? "");
    setFullName(user?.full_name ?? "");
    setRole(user?.role ?? "STUDENT");
    setPassword("");
    setIsActive(user?.is_active ?? true);
    setError(null);
  }, [open, user]);

  const handleSave = async () => {
    if (!username.trim() || !fullName.trim()) {
      setError("Заполните логин и ФИО");
      return;
    }
    if (!user && password.length < 6) {
      setError("Пароль должен содержать не менее 6 символов");
      return;
    }
    if (user && password && password.length < 6) {
      setError("Новый пароль должен содержать не менее 6 символов");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const saved = user
        ? await updateUser(user.id, {
            username: username.trim(),
            full_name: fullName.trim(),
            role,
            is_active: isActive,
            ...(password ? { password } : {}),
          })
        : await createUser({
            username: username.trim(),
            full_name: fullName.trim(),
            role,
            password,
            is_active: isActive,
          });
      onSaved(saved);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        {user ? "Редактирование пользователя" : "Новый пользователь"}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Логин"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
            fullWidth
          />
          <TextField
            label="ФИО"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
            fullWidth
          />
          <TextField
            select
            label="Роль"
            value={role}
            onChange={(event) => setRole(event.target.value as UserRole)}
            fullWidth
          >
            {ROLES.map((item) => (
              <MenuItem key={item} value={item}>
                {ROLE_LABELS[item] ?? item}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label={user ? "Новый пароль (необязательно)" : "Пароль"}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            required={!user}
            fullWidth
          />
          <FormControlLabel
            control={
              <Switch
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
              />
            }
            label="Пользователь активен"
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Отмена
        </Button>
        <Button variant="contained" onClick={handleSave} disabled={saving}>
          {saving ? "Сохранение..." : "Сохранить"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
