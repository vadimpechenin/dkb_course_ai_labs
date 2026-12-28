import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import { getAttempts } from "../api/attempts";
import { getErrorMessage } from "../api/client";
import { getLabTasks } from "../api/labTasks";
import { getStudents } from "../api/users";
import ErrorMessage from "../components/common/ErrorMessage";
import Loading from "../components/common/Loading";
import PageTitle from "../components/common/PageTitle";
import { useAuth } from "../context/authContext";
import type { User } from "../types/auth";
import type { LabTask, StudentAttempt } from "../types/lab";
import {
  ATTEMPT_STATUS_LABELS,
  labAttemptPath,
  labAttemptRunPath,
} from "../utils/constants";
import { formatDateTime, formatNumber } from "../utils/formatters";

export default function AttemptsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isStaff = user?.role === "TEACHER" || user?.role === "ADMIN";

  const [attempts, setAttempts] = useState<StudentAttempt[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [tasks, setTasks] = useState<LabTask[]>([]);
  const [studentId, setStudentId] = useState(searchParams.get("user_id") ?? "");
  const [taskId, setTaskId] = useState(searchParams.get("task_id") ?? "");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStudentId(searchParams.get("user_id") ?? "");
    setTaskId(searchParams.get("task_id") ?? "");
  }, [searchParams]);

  useEffect(() => {
    if (!isStaff) {
      return;
    }
    void Promise.all([getStudents({ limit: 500 }), getLabTasks({ limit: 500 })])
      .then(([studentsData, tasksData]) => {
        setStudents(studentsData);
        setTasks(tasksData);
      })
      .catch(() => {
        setStudents([]);
        setTasks([]);
      });
  }, [isStaff]);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAttempts({
        user_id: isStaff && studentId ? studentId : undefined,
        task_id: taskId || undefined,
        status: status || undefined,
        limit: 500,
      });
      setAttempts(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isStaff, studentId, taskId, status]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const attemptNumbers = useMemo(() => {
    const sorted = [...attempts].sort(
      (a, b) =>
        new Date(a.started_at).getTime() - new Date(b.started_at).getTime()
    );
    const counters = new Map<string, number>();
    const numbers = new Map<string, number>();
    for (const attempt of sorted) {
      const key = `${attempt.user_id}:${attempt.task_id}`;
      const next = (counters.get(key) ?? 0) + 1;
      counters.set(key, next);
      numbers.set(attempt.id, next);
    }
    return numbers;
  }, [attempts]);

  const totalByTask = useMemo(() => {
    const counts = new Map<string, number>();
    for (const attempt of attempts) {
      const key = attempt.task_code ?? attempt.task_id;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    return counts;
  }, [attempts]);

  return (
    <>
      <PageTitle
        title={isStaff ? "Попытки студентов" : "Мои попытки"}
        subtitle={
          isStaff
            ? "История выполнения лабораторных работ студентами"
            : "История выполнения лабораторных работ"
        }
      />

      {isStaff && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={2}
              useFlexGap
              sx={{ flexWrap: "wrap" }}
            >
              <TextField
                select
                size="small"
                label="Студент"
                value={studentId}
                onChange={(event) => setStudentId(event.target.value)}
                sx={{ minWidth: 240 }}
              >
                <MenuItem value="">Все студенты</MenuItem>
                {students.map((student) => (
                  <MenuItem key={student.id} value={student.id}>
                    {student.username} — {student.full_name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                size="small"
                label="Задание"
                value={taskId}
                onChange={(event) => setTaskId(event.target.value)}
                sx={{ minWidth: 260 }}
              >
                <MenuItem value="">Все задания</MenuItem>
                {tasks.map((task) => (
                  <MenuItem key={task.id} value={task.id}>
                    {task.code} — {task.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                size="small"
                label="Статус"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                sx={{ minWidth: 180 }}
              >
                <MenuItem value="">Все статусы</MenuItem>
                <MenuItem value="IN_PROGRESS">
                  {ATTEMPT_STATUS_LABELS.IN_PROGRESS}
                </MenuItem>
                <MenuItem value="COMPLETED">
                  {ATTEMPT_STATUS_LABELS.COMPLETED}
                </MenuItem>
              </TextField>
            </Stack>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} onRetry={reload} />
      ) : (
        <>
          <Box sx={{ mb: 1.5, display: "flex", flexWrap: "wrap", gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Всего попыток: {attempts.length}
            </Typography>
            {[...totalByTask.entries()].map(([taskCode, count]) => (
              <Chip
                key={taskCode}
                size="small"
                variant="outlined"
                label={`${taskCode}: ${count}`}
              />
            ))}
          </Box>

          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Задание</TableCell>
                  {isStaff && <TableCell>Студент</TableCell>}
                  <TableCell>Попытка</TableCell>
                  <TableCell>Дата начала</TableCell>
                  <TableCell>Дата завершения</TableCell>
                  <TableCell>Статус</TableCell>
                  <TableCell align="right">Результат</TableCell>
                  <TableCell align="right">Действия</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {attempts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={isStaff ? 8 : 7} align="center" sx={{ py: 4 }}>
                      Попыток пока нет
                    </TableCell>
                  </TableRow>
                ) : (
                  attempts.map((attempt) => (
                    <TableRow key={attempt.id} hover>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {attempt.task_code ?? "—"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {attempt.task_name ?? attempt.task_id}
                        </Typography>
                      </TableCell>
                      {isStaff && <TableCell>{attempt.username ?? "—"}</TableCell>}
                      <TableCell>
                        №{attemptNumbers.get(attempt.id) ?? 1}
                      </TableCell>
                      <TableCell>{formatDateTime(attempt.started_at)}</TableCell>
                      <TableCell>{formatDateTime(attempt.completed_at)}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          color={attempt.status === "COMPLETED" ? "success" : "info"}
                          label={
                            ATTEMPT_STATUS_LABELS[attempt.status] ?? attempt.status
                          }
                        />
                      </TableCell>
                      <TableCell align="right">
                        {attempt.score !== null
                          ? `${formatNumber(attempt.score)} из 100`
                          : "—"}
                      </TableCell>
                      <TableCell align="right">
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{ justifyContent: "flex-end" }}
                        >
                          <Button
                            size="small"
                            onClick={() => navigate(labAttemptPath(attempt.id))}
                          >
                            Открыть
                          </Button>
                          {!isStaff &&
                            attempt.status === "IN_PROGRESS" && (
                              <Button
                                size="small"
                                variant="contained"
                                onClick={() =>
                                  navigate(labAttemptRunPath(attempt.id))
                                }
                              >
                                Продолжить
                              </Button>
                            )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </>
  );
}
