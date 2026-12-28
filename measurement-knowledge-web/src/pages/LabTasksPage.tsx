import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import PlayArrowOutlinedIcon from "@mui/icons-material/PlayArrowOutlined";

import { getErrorMessage } from "../api/client";
import { deleteLabTask, getLabTasks } from "../api/labTasks";
import ConfirmDialog from "../components/common/ConfirmDialog";
import ErrorMessage from "../components/common/ErrorMessage";
import Loading from "../components/common/Loading";
import PageTitle from "../components/common/PageTitle";
import SearchField from "../components/common/SearchField";
import TaskFormDialog from "../components/lab/TaskFormDialog";
import { useAuth } from "../context/authContext";
import { useParts } from "../hooks/useParts";
import type { LabTask } from "../types/lab";
import { DIFFICULTY_LABELS, labTaskPath } from "../utils/constants";

export default function LabTasksPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { parts } = useParts();
  const isStaff = user?.role === "TEACHER" || user?.role === "ADMIN";

  const [tasks, setTasks] = useState<LabTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<LabTask | null>(null);
  const [deleting, setDeleting] = useState<LabTask | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setTasks(await getLabTasks({ limit: 500 }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const partNames = useMemo(
    () => new Map(parts.map((part) => [part.id, `${part.code} — ${part.name}`])),
    [parts]
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return tasks;
    }
    return tasks.filter((task) =>
      [
        task.code,
        task.name,
        task.description ?? "",
        partNames.get(task.part_id) ?? "",
      ].some((field) => field.toLowerCase().includes(query))
    );
  }, [tasks, search, partNames]);

  const handleDelete = async () => {
    if (!deleting) {
      return;
    }
    setActionError(null);
    try {
      await deleteLabTask(deleting.id);
      setDeleting(null);
      await reload();
    } catch (err) {
      setDeleting(null);
      setActionError(getErrorMessage(err));
    }
  };

  return (
    <>
      <PageTitle
        title={isStaff ? "Лабораторные задания" : "Доступные лабораторные задания"}
        subtitle={
          isStaff
            ? "Управление заданиями учебного модуля и их требованиями"
            : "Выберите задание, изучите его и перейдите к выполнению"
        }
        actions={
          isStaff ? (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              Создать задание
            </Button>
          ) : undefined
        }
      />

      <Box sx={{ mb: 2 }}>
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Код, название, деталь"
        />
      </Box>

      {actionError && (
        <Box sx={{ mb: 2 }}>
          <ErrorMessage title="Ошибка операции" message={actionError} />
        </Box>
      )}

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} onRetry={reload} />
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Код</TableCell>
                <TableCell>Название и описание</TableCell>
                <TableCell>Деталь</TableCell>
                <TableCell>Сложность</TableCell>
                <TableCell>Доступность</TableCell>
                <TableCell align="right">Действия</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    Задания не найдены
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((task) => (
                  <TableRow key={task.id} hover>
                    <TableCell>
                      <Chip size="small" variant="outlined" label={task.code} />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 520 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {task.name}
                      </Typography>
                      {task.description && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {task.description}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{partNames.get(task.part_id) ?? "—"}</TableCell>
                    <TableCell>
                      {task.difficulty
                        ? DIFFICULTY_LABELS[task.difficulty] ?? task.difficulty
                        : "—"}
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        color={task.is_active ? "success" : "default"}
                        label={task.is_active ? "Доступно" : "Недоступно"}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ justifyContent: "flex-end" }}
                      >
                        <Tooltip title={isStaff ? "Открыть карточку" : "Открыть"}>
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => navigate(labTaskPath(task.id))}
                          >
                            {isStaff ? <EditOutlinedIcon /> : <PlayArrowOutlinedIcon />}
                          </IconButton>
                        </Tooltip>
                        {isStaff && (
                          <>
                            <Tooltip title="Редактировать">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setEditing(task);
                                  setFormOpen(true);
                                }}
                              >
                                <EditOutlinedIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Удалить">
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => setDeleting(task)}
                              >
                                <DeleteOutlineIcon />
                              </IconButton>
                            </Tooltip>
                          </>
                        )}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <TaskFormDialog
        open={formOpen}
        task={editing}
        parts={parts}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          setFormOpen(false);
          void reload();
        }}
      />

      <ConfirmDialog
        open={deleting !== null}
        title="Удалить задание?"
        message={`Задание «${deleting?.name ?? ""}» будет удалено. Задания, по которым есть попытки, удалить нельзя.`}
        confirmLabel="Удалить"
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
