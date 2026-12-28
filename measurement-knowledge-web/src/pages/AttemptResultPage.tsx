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
  Grid,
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
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";

import {
  getAttempt,
  getAttemptAnswers,
  getAttemptRecommendations,
  reviewAttempt,
} from "../api/attempts";
import { getErrorMessage } from "../api/client";
import { getDevices } from "../api/devices";
import { getLabTask, getTaskRequirements } from "../api/labTasks";
import { getMethods } from "../api/methods";
import { getPart, getPartParameters } from "../api/parts";
import ErrorMessage from "../components/common/ErrorMessage";
import Loading from "../components/common/Loading";
import PageTitle from "../components/common/PageTitle";
import PartDetails from "../components/parts/PartDetails";
import { useAuth } from "../context/authContext";
import { useKnowledgeBase } from "../hooks/useKnowledgeBase";
import { useParts } from "../hooks/useParts";
import type { MeasuringDevice } from "../types/device";
import type {
  AttemptAnswer,
  AttemptRecommendation,
  LabTask,
  StudentAttempt,
  TaskRequirement,
} from "../types/lab";
import type { MeasurementMethod } from "../types/method";
import type { Part, PartParameter } from "../types/part";
import {
  ATTEMPT_STATUS_LABELS,
  labAttemptRunPath,
  ROUTES,
} from "../utils/constants";
import { formatDateTime, formatNumber } from "../utils/formatters";

export default function AttemptResultPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isStaff = user?.role === "TEACHER" || user?.role === "ADMIN";

  const { partTypes } = useParts();
  const { parameterTypes, units } = useKnowledgeBase();

  const [attempt, setAttempt] = useState<StudentAttempt | null>(null);
  const [task, setTask] = useState<LabTask | null>(null);
  const [part, setPart] = useState<Part | null>(null);
  const [parameters, setParameters] = useState<PartParameter[]>([]);
  const [requirements, setRequirements] = useState<TaskRequirement[]>([]);
  const [answers, setAnswers] = useState<AttemptAnswer[]>([]);
  const [recommendations, setRecommendations] = useState<AttemptRecommendation[]>([]);
  const [devices, setDevices] = useState<MeasuringDevice[]>([]);
  const [methods, setMethods] = useState<MeasurementMethod[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const [scoreInput, setScoreInput] = useState("");
  const [commentsInput, setCommentsInput] = useState("");
  const [savingReview, setSavingReview] = useState(false);

  const loadAll = useCallback(async () => {
    if (!attemptId) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const attemptData = await getAttempt(attemptId);
      const [taskData, requirementsData, answersData, recommendationsData] =
        await Promise.all([
          getLabTask(attemptData.task_id),
          getTaskRequirements(attemptData.task_id),
          getAttemptAnswers(attemptId),
          getAttemptRecommendations(attemptId),
        ]);
      const [partData, parametersData] = await Promise.all([
        getPart(taskData.part_id),
        getPartParameters(taskData.part_id),
      ]);
      setAttempt(attemptData);
      setTask(taskData);
      setRequirements(
        [...requirementsData].sort(
          (a, b) => a.requirement_order - b.requirement_order
        )
      );
      setAnswers(answersData);
      setRecommendations(recommendationsData);
      setPart(partData);
      setParameters(parametersData);
      setScoreInput(attemptData.score !== null ? String(attemptData.score) : "");
      setCommentsInput(attemptData.comments ?? "");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [attemptId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    void Promise.all([getDevices({ limit: 500 }), getMethods()])
      .then(([devicesData, methodsData]) => {
        setDevices(devicesData);
        setMethods(methodsData);
      })
      .catch(() => {
        setDevices([]);
        setMethods([]);
      });
  }, []);

  const answersByParameter = useMemo(
    () => new Map(answers.map((answer) => [answer.part_parameter_id, answer])),
    [answers]
  );

  const recommendationsByParameter = useMemo(() => {
    const map = new Map<string, AttemptRecommendation[]>();
    for (const item of recommendations) {
      const list = map.get(item.part_parameter_id) ?? [];
      list.push(item);
      map.set(item.part_parameter_id, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.recommendation_rank - b.recommendation_rank);
    }
    return map;
  }, [recommendations]);

  const deviceById = useMemo(
    () => new Map(devices.map((device) => [device.id, device])),
    [devices]
  );

  const methodById = useMemo(
    () => new Map(methods.map((method) => [method.id, method])),
    [methods]
  );

  const partType = useMemo(
    () => partTypes.find((type) => type.id === part?.part_type_id),
    [partTypes, part]
  );

  const deviceLabel = (deviceId: string, fallback?: string | null) => {
    const device = deviceById.get(deviceId);
    if (device) {
      return `${device.code} — ${device.name}`;
    }
    return fallback ?? deviceId;
  };

  const methodLabel = (deviceId: string) => {
    const device = deviceById.get(deviceId);
    if (!device) {
      return "—";
    }
    const method = methodById.get(device.method_id);
    return method ? `${method.code} — ${method.name}` : "—";
  };

  const handleSaveReview = async () => {
    if (!attemptId) {
      return;
    }
    setSavingReview(true);
    setActionError(null);
    setInfoMessage(null);
    try {
      const parsedScore = scoreInput.trim() === "" ? null : Number(scoreInput);
      if (parsedScore !== null && (Number.isNaN(parsedScore) || parsedScore < 0 || parsedScore > 100)) {
        setActionError("Оценка должна быть числом от 0 до 100");
        return;
      }
      const updated = await reviewAttempt(attemptId, {
        score: parsedScore,
        comments: commentsInput,
      });
      setAttempt(updated);
      setInfoMessage("Оценка и комментарий сохранены");
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setSavingReview(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (error || !attempt || !task) {
    return (
      <ErrorMessage message={error ?? "Попытка не найдена"} onRetry={loadAll} />
    );
  }

  const isOwnerStudent = user?.role === "STUDENT" && user.id === attempt.user_id;
  const requiredRequirements = requirements.filter((item) => item.required);
  const answeredRequired = requiredRequirements.filter((item) =>
    answersByParameter.has(item.part_parameter_id)
  );

  return (
    <>
      <PageTitle
        title="Результат лабораторной работы"
        subtitle={`${task.code} — ${task.name}${
          isStaff && attempt.username ? ` · студент ${attempt.username}` : ""
        }`}
        actions={
          <>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate(ROUTES.labAttempts)}
            >
              К попыткам
            </Button>
            {isOwnerStudent && attempt.status === "IN_PROGRESS" && (
              <Button
                variant="contained"
                startIcon={<PlayArrowIcon />}
                onClick={() => navigate(labAttemptRunPath(attempt.id))}
              >
                Продолжить выполнение
              </Button>
            )}
          </>
        }
      />

      <Stack spacing={3}>
        {actionError && <ErrorMessage title="Ошибка операции" message={actionError} />}
        {infoMessage && (
          <Alert severity="success" onClose={() => setInfoMessage(null)}>
            {infoMessage}
          </Alert>
        )}
        {attempt.status === "IN_PROGRESS" && (
          <Alert severity="info">
            Попытка ещё не завершена. Ответы и рекомендации сохранены и будут
            доступны при продолжении работы.
          </Alert>
        )}

        <Card>
          <CardContent>
            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              sx={{ flexWrap: "wrap", alignItems: "center", mb: 2 }}
            >
              <Chip size="small" label={task.code} variant="outlined" />
              <Chip
                size="small"
                color={attempt.status === "COMPLETED" ? "success" : "info"}
                label={ATTEMPT_STATUS_LABELS[attempt.status] ?? attempt.status}
              />
              {isStaff && attempt.username && (
                <Chip size="small" label={`Студент: ${attempt.username}`} />
              )}
            </Stack>
            <Typography variant="h6" gutterBottom>
              Исходное задание
            </Typography>
            <Typography variant="body2" sx={{ mb: 2, whiteSpace: "pre-line" }}>
              {task.description ?? "Описание не задано"}
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, md: 3 }}>
                <Typography variant="caption" color="text.secondary">
                  Дата начала
                </Typography>
                <Typography variant="body2">{formatDateTime(attempt.started_at)}</Typography>
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <Typography variant="caption" color="text.secondary">
                  Дата завершения
                </Typography>
                <Typography variant="body2">
                  {formatDateTime(attempt.completed_at)}
                </Typography>
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <Typography variant="caption" color="text.secondary">
                  Результат
                </Typography>
                <Typography variant="body2">
                  {attempt.score !== null
                    ? `${formatNumber(attempt.score)} из 100`
                    : "—"}
                </Typography>
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <Typography variant="caption" color="text.secondary">
                  Выполнено обязательных требований
                </Typography>
                <Typography variant="body2">
                  {answeredRequired.length} из {requiredRequirements.length}
                </Typography>
              </Grid>
            </Grid>
            {attempt.comments && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography variant="caption" color="text.secondary">
                  Комментарий к попытке
                </Typography>
                <Typography variant="body2">{attempt.comments}</Typography>
              </>
            )}
          </CardContent>
        </Card>

        {part && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Характеристики детали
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

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Результат проверки требований
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>№</TableCell>
                    <TableCell>Требование</TableCell>
                    <TableCell>Обязательное</TableCell>
                    <TableCell>Ответ дан</TableCell>
                    <TableCell>Верность</TableCell>
                    <TableCell align="right">Балл</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {requirements.map((requirement) => {
                    const answer = answersByParameter.get(
                      requirement.part_parameter_id
                    );
                    return (
                      <TableRow key={requirement.id}>
                        <TableCell>{requirement.requirement_order}</TableCell>
                        <TableCell>
                          {requirement.parameter_name ?? requirement.part_parameter_id}
                        </TableCell>
                        <TableCell>{requirement.required ? "Да" : "Нет"}</TableCell>
                        <TableCell>{answer ? "Да" : "Нет"}</TableCell>
                        <TableCell>
                          {answer ? (
                            <Chip
                              size="small"
                              color={answer.is_correct ? "success" : "error"}
                              label={answer.is_correct ? "Верно" : "Неверно"}
                            />
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {answer ? formatNumber(answer.score) : "—"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Ответы студента
            </Typography>
            {answers.length === 0 ? (
              <Alert severity="info">Ответы ещё не даны</Alert>
            ) : (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Параметр</TableCell>
                      <TableCell>Выбранный прибор</TableCell>
                      <TableCell>Метод измерения</TableCell>
                      <TableCell>Комментарий</TableCell>
                      <TableCell>Верность</TableCell>
                      <TableCell align="right">Балл</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {requirements
                      .map((requirement) =>
                        answersByParameter.get(requirement.part_parameter_id)
                      )
                      .filter((answer): answer is AttemptAnswer => Boolean(answer))
                      .map((answer) => (
                        <TableRow key={answer.id}>
                          <TableCell>
                            {answer.parameter_name ?? answer.part_parameter_id}
                          </TableCell>
                          <TableCell>
                            {deviceLabel(
                              answer.selected_device_id,
                              answer.device_code
                                ? `${answer.device_code} — ${answer.device_name}`
                                : null
                            )}
                          </TableCell>
                          <TableCell>{methodLabel(answer.selected_device_id)}</TableCell>
                          <TableCell sx={{ maxWidth: 260 }}>
                            {answer.answer_comment ?? "—"}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              color={answer.is_correct ? "success" : "error"}
                              label={answer.is_correct ? "Верно" : "Неверно"}
                            />
                          </TableCell>
                          <TableCell align="right">
                            {formatNumber(answer.score)}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Рекомендации экспертной системы
            </Typography>
            {recommendations.length === 0 ? (
              <Alert severity="info">
                Рекомендации для этой попытки не формировались
              </Alert>
            ) : (
              <Stack spacing={2}>
                {requirements.map((requirement) => {
                  const items =
                    recommendationsByParameter.get(requirement.part_parameter_id) ?? [];
                  if (items.length === 0) {
                    return null;
                  }
                  return (
                    <Paper
                      key={requirement.id}
                      variant="outlined"
                      sx={{ p: 2 }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                        {requirement.parameter_name ?? requirement.part_parameter_id}
                      </Typography>
                      <Stack spacing={1}>
                        {items.map((item) => (
                          <Box key={item.id}>
                            <Box
                              sx={{
                                display: "flex",
                                flexWrap: "wrap",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <Chip
                                size="small"
                                color={
                                  item.recommendation_rank === 1
                                    ? "primary"
                                    : "default"
                                }
                                label={`Ранг ${item.recommendation_rank}`}
                              />
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {item.device_name}
                              </Typography>
                              <Chip
                                size="small"
                                variant="outlined"
                                label={item.device_code}
                              />
                              {item.rule_code && (
                                <Chip
                                  size="small"
                                  variant="outlined"
                                  color="secondary"
                                  label={`Правило ${item.rule_code}`}
                                />
                              )}
                            </Box>
                            {item.explanation && (
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ mt: 0.5 }}
                              >
                                {item.explanation}
                              </Typography>
                            )}
                          </Box>
                        ))}
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>
            )}
          </CardContent>
        </Card>

        {isStaff && attempt.status === "COMPLETED" && (
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Проверка преподавателем
              </Typography>
              <Stack spacing={2}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 4 }}>
                    <TextField
                      label="Оценка (0–100)"
                      type="number"
                      value={scoreInput}
                      onChange={(event) => setScoreInput(event.target.value)}
                      slotProps={{ htmlInput: { min: 0, max: 100, step: 0.01 } }}
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 8 }}>
                    <TextField
                      label="Комментарий преподавателя"
                      value={commentsInput}
                      onChange={(event) => setCommentsInput(event.target.value)}
                      multiline
                      minRows={1}
                      fullWidth
                    />
                  </Grid>
                </Grid>
                <Box>
                  <Button
                    variant="contained"
                    startIcon={<SaveOutlinedIcon />}
                    onClick={() => void handleSaveReview()}
                    disabled={savingReview}
                  >
                    {savingReview ? "Сохранение..." : "Сохранить оценку"}
                  </Button>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Stack>
    </>
  );
}
