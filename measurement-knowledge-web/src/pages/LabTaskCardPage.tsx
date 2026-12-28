import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import RestoreIcon from "@mui/icons-material/Restore";

import {
  getAttempts,
  createAttempt,
} from "../api/attempts";
import { getErrorMessage } from "../api/client";
import {
  deleteTaskRequirement,
  getLabTask,
  getTaskRequirements,
} from "../api/labTasks";
import { getPart, getPartParameters } from "../api/parts";
import ConfirmDialog from "../components/common/ConfirmDialog";
import ErrorMessage from "../components/common/ErrorMessage";
import Loading from "../components/common/Loading";
import PageTitle from "../components/common/PageTitle";
import RequirementsPanel from "../components/lab/RequirementsPanel";
import RequirementFormDialog from "../components/lab/RequirementFormDialog";
import PartDetails from "../components/parts/PartDetails";
import { useAuth } from "../context/authContext";
import { useKnowledgeBase } from "../hooks/useKnowledgeBase";
import { useParts } from "../hooks/useParts";
import type { LabTask, StudentAttempt, TaskRequirement } from "../types/lab";
import type { Part, PartParameter } from "../types/part";
import {
  ATTEMPT_STATUS_LABELS,
  DIFFICULTY_LABELS,
  labAttemptPath,
  labAttemptRunPath,
  ROUTES,
} from "../utils/constants";
import { formatDateTime, formatScore } from "../utils/formatters";

const WORKFLOW_STEPS = [
  "Ознакомление с заданием",
  "Изучение характеристик детали",
  "Определение условий измерения",
  "Запуск экспертного подбора",
  "Просмотр рекомендованных средств измерения",
  "Изучение обоснования рекомендаций",
  "Ответы на контрольные вопросы",
  "Проверка выполнения требований",
  "Завершение лабораторной работы",
];

export default function LabTaskCardPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isStaff = user?.role === "TEACHER" || user?.role === "ADMIN";
  const isStudent = user?.role === "STUDENT";

  const { partTypes } = useParts();
  const { parameterTypes, units } = useKnowledgeBase();

  const [task, setTask] = useState<LabTask | null>(null);
  const [requirements, setRequirements] = useState<TaskRequirement[]>([]);
  const [part, setPart] = useState<Part | null>(null);
  const [parameters, setParameters] = useState<PartParameter[]>([]);
  const [attempts, setAttempts] = useState<StudentAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingRequirement, setEditingRequirement] =
    useState<TaskRequirement | null>(null);
  const [deletingRequirement, setDeletingRequirement] =
    useState<TaskRequirement | null>(null);

  const reload = useCallback(async () => {
    if (!taskId) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [taskData, requirementsData] = await Promise.all([
        getLabTask(taskId),
        getTaskRequirements(taskId),
      ]);
      setTask(taskData);
      setRequirements(requirementsData);
      const [partData, parametersData] = await Promise.all([
        getPart(taskData.part_id),
        getPartParameters(taskData.part_id),
      ]);
      setPart(partData);
      setParameters(parametersData);
      if (isStudent) {
        setAttempts(await getAttempts({ task_id: taskId, limit: 100 }));
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [taskId, isStudent]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const activeAttempt = useMemo(
    () => attempts.find((attempt) => attempt.status === "IN_PROGRESS") ?? null,
    [attempts]
  );

  const partType = useMemo(
    () => partTypes.find((type) => type.id === part?.part_type_id),
    [partTypes, part]
  );

  const requiredCount = requirements.filter((item) => item.required).length;

  const handleStart = async () => {
    if (!task) {
      return;
    }
    if (activeAttempt) {
      navigate(labAttemptRunPath(activeAttempt.id));
      return;
    }
    setStarting(true);
    setActionError(null);
    try {
      const attempt = await createAttempt(task.id);
      navigate(labAttemptRunPath(attempt.id));
    } catch (err) {
      setActionError(getErrorMessage(err));
      await reload();
    } finally {
      setStarting(false);
    }
  };

  const handleDeleteRequirement = async () => {
    if (!deletingRequirement) {
      return;
    }
    setActionError(null);
    try {
      await deleteTaskRequirement(deletingRequirement.id);
      setDeletingRequirement(null);
      await reload();
    } catch (err) {
      setDeletingRequirement(null);
      setActionError(getErrorMessage(err));
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (error || !task) {
    return (
      <ErrorMessage
        message={error ?? "Лабораторное задание не найдено"}
        onRetry={reload}
      />
    );
  }

  return (
    <>
      <PageTitle
        title={task.name}
        subtitle={`Лабораторное задание ${task.code}`}
        actions={
          <>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate(ROUTES.labTasks)}
            >
              К списку заданий
            </Button>
            {isStudent && (
              <Button
                variant="contained"
                startIcon={activeAttempt ? <RestoreIcon /> : <PlayArrowIcon />}
                onClick={() => void handleStart()}
                disabled={starting || !task.is_active}
              >
                {starting
                  ? "Создание попытки..."
                  : activeAttempt
                    ? "Продолжить выполнение"
                    : "Начать выполнение"}
              </Button>
            )}
          </>
        }
      />

      <Stack spacing={3}>
        {actionError && <ErrorMessage title="Ошибка операции" message={actionError} />}
        {!task.is_active && isStudent && (
          <Alert severity="warning">Задание недоступно для выполнения</Alert>
        )}

        <Card>
          <CardContent>
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ flexWrap: "wrap", alignItems: "center", mb: 2 }}
            >
              <Chip label={task.code} size="small" color="primary" variant="outlined" />
              {task.difficulty && (
                <Chip
                  size="small"
                  label={DIFFICULTY_LABELS[task.difficulty] ?? task.difficulty}
                />
              )}
              <Chip
                size="small"
                color={task.is_active ? "success" : "default"}
                label={task.is_active ? "Доступно" : "Недоступно"}
              />
              {part && (
                <Chip size="small" variant="outlined" label={`Деталь: ${part.code}`} />
              )}
            </Stack>

            <Typography variant="h6" gutterBottom>
              Цель работы
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              {task.name}
            </Typography>

            <Typography variant="h6" gutterBottom>
              Описание
            </Typography>
            <Typography variant="body2" sx={{ mb: 2, whiteSpace: "pre-line" }}>
              {task.description ?? "Описание не задано"}
            </Typography>

            <Typography variant="h6" gutterBottom>
              Инструкции (порядок выполнения)
            </Typography>
            <Box component="ol" sx={{ pl: 2.5, m: 0 }}>
              {WORKFLOW_STEPS.map((step) => (
                <Typography component="li" variant="body2" key={step} sx={{ mb: 0.5 }}>
                  {step}
                </Typography>
              ))}
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="h6" gutterBottom>
              Условия завершения
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Работа считается выполненной, когда студент дал ответы на все
              обязательные требования задания ({requiredCount} из {requirements.length})
              и завершил попытку. Оценка и признаки верности ответов формируются
              экспертной системой на сервере.
            </Typography>
          </CardContent>
        </Card>

        {part && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Исходная деталь и её характеристики
              </Typography>
              <PartDetails
                part={part}
                partType={partType}
                parameters={parameters}
                parameterTypes={parameterTypes}
                units={units}
              />
            </CardContent>
          </Card>
        )}

        <RequirementsPanel
          requirements={requirements}
          canEdit={isStaff}
          onCreate={() => {
            setEditingRequirement(null);
            setFormOpen(true);
          }}
          onEdit={(requirement) => {
            setEditingRequirement(requirement);
            setFormOpen(true);
          }}
          onDelete={(requirement) => setDeletingRequirement(requirement)}
        />

        {isStudent && attempts.length > 0 && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Мои попытки по этому заданию
              </Typography>
              <Stack spacing={1}>
                {attempts.map((attempt) => (
                  <Box
                    key={attempt.id}
                    sx={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                    }}
                  >
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}>
                      <Chip
                        size="small"
                        color={attempt.status === "COMPLETED" ? "success" : "info"}
                        label={ATTEMPT_STATUS_LABELS[attempt.status] ?? attempt.status}
                      />
                      <Typography variant="body2">
                        Начата: {formatDateTime(attempt.started_at)}
                      </Typography>
                      {attempt.completed_at && (
                        <Typography variant="body2" color="text.secondary">
                          Завершена: {formatDateTime(attempt.completed_at)}
                        </Typography>
                      )}
                      {attempt.score !== null && (
                        <Typography variant="body2" color="text.secondary">
                          Результат: {formatScore(attempt.score)}
                        </Typography>
                      )}
                    </Box>
                    <Button
                      size="small"
                      onClick={() =>
                        navigate(
                          attempt.status === "IN_PROGRESS"
                            ? labAttemptRunPath(attempt.id)
                            : labAttemptPath(attempt.id)
                        )
                      }
                    >
                      {attempt.status === "IN_PROGRESS" ? "Продолжить" : "Результат"}
                    </Button>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        )}
      </Stack>

      <RequirementFormDialog
        open={formOpen}
        taskId={task.id}
        requirement={editingRequirement}
        parameters={parameters}
        onClose={() => setFormOpen(false)}
        onSaved={() => {
          setFormOpen(false);
          void reload();
        }}
      />

      <ConfirmDialog
        open={deletingRequirement !== null}
        title="Удалить требование?"
        message="Требование будет удалено из задания. Требования заданий, по которым уже есть попытки, удалить нельзя."
        confirmLabel="Удалить"
        onConfirm={() => void handleDeleteRequirement()}
        onCancel={() => setDeletingRequirement(null)}
      />
    </>
  );
}
