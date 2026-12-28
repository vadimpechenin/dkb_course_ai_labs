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
import { createLabTask, updateLabTask } from "../../api/labTasks";
import type { LabTask } from "../../types/lab";
import type { Part } from "../../types/part";
import { DIFFICULTY_LABELS } from "../../utils/constants";

interface TaskFormDialogProps {
  open: boolean;
  task: LabTask | null;
  parts: Part[];
  onClose: () => void;
  onSaved: (task: LabTask) => void;
}

const DIFFICULTIES = ["EASY", "MEDIUM", "HARD"];

export default function TaskFormDialog({
  open,
  task,
  parts,
  onClose,
  onSaved,
}: TaskFormDialogProps) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [partId, setPartId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    setCode(task?.code ?? "");
    setName(task?.name ?? "");
    setDescription(task?.description ?? "");
    setDifficulty(task?.difficulty ?? "");
    setPartId(task?.part_id ?? "");
    setIsActive(task?.is_active ?? true);
    setError(null);
  }, [open, task]);

  const handleSave = async () => {
    if (!code.trim() || !name.trim() || !partId) {
      setError("Заполните код, название и деталь задания");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        code: code.trim(),
        name: name.trim(),
        description: description.trim() ? description.trim() : null,
        difficulty: difficulty || null,
        part_id: partId,
        is_active: isActive,
      };
      const saved = task
        ? await updateLabTask(task.id, payload)
        : await createLabTask(payload);
      onSaved(saved);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {task ? "Редактирование лабораторного задания" : "Новое лабораторное задание"}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Код задания"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Название"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            fullWidth
          />
          <TextField
            label="Описание"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            multiline
            minRows={4}
            fullWidth
          />
          <TextField
            select
            label="Деталь"
            value={partId}
            onChange={(event) => setPartId(event.target.value)}
            required
            fullWidth
          >
            {parts.map((part) => (
              <MenuItem key={part.id} value={part.id}>
                {part.code} — {part.name}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="Сложность"
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
            fullWidth
          >
            <MenuItem value="">Не указана</MenuItem>
            {DIFFICULTIES.map((item) => (
              <MenuItem key={item} value={item}>
                {DIFFICULTY_LABELS[item] ?? item}
              </MenuItem>
            ))}
          </TextField>
          <FormControlLabel
            control={
              <Switch
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
              />
            }
            label="Задание доступно студентам"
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
