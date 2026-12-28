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
  MenuItem,
  Paper,
  Stack,
  Step,
  StepButton,
  Stepper,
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
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import BoltOutlinedIcon from "@mui/icons-material/BoltOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlined";

import {
  completeAttempt,
  createAttemptAnswer,
  generateAttemptRecommendations,
  getAttempt,
  getAttemptAnswers,
  getAttemptRecommendations,
  updateAttemptAnswer,
} from "../api/attempts";
import { getErrorMessage } from "../api/client";
import { getDevices } from "../api/devices";
import { getLabTask, getTaskRequirements } from "../api/labTasks";
import { getPart, getPartParameters } from "../api/parts";
import ErrorMessage from "../components/common/ErrorMessage";
import Loading from "../components/common/Loading";
import PageTitle from "../components/common/PageTitle";
import RequirementsPanel from "../components/lab/RequirementsPanel";
import PartDetails from "../components/parts/PartDetails";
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
import type { Part, PartParameter } from "../types/part";
import { labAttemptPath, ROUTES } from "../utils/constants";
import { formatNumber, formatScore } from "../utils/formatters";

const STEPS = [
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

const ANSWERS_STEP = 6;
const CHECK_STEP = 7;
const FINISH_STEP = 8;

interface AnswerDraft {
  deviceId: string;
  comment: string;
}

const buildDrafts = (
  requirements: TaskRequirement[],
  answers: AttemptAnswer[]
): Record<string, AnswerDraft> => {
  const drafts: Record<string, AnswerDraft> = {};
  for (const requirement of requirements) {
    const answer = answers.find(
      (item) => item.part_parameter_id === requirement.part_parameter_id
    );
    drafts[requirement.part_parameter_id] = {
      deviceId: answer?.selected_device_id ?? "",
      comment: answer?.answer_comment ?? "",
    };
  }
  return drafts;
};

export default function AttemptRunPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const { partTypes } = useParts();
  const { parameterTypes, units } = useKnowledgeBase();

  const [attempt, setAttempt] = useState<StudentAttempt | null>(null);
  const [task, setTask] = useState<LabTask | null>(null);
  const [part, setPart] = useState<Part | null>(null);
  const [parameters, setParameters] = useState<PartParameter[]>([]);
  const [requirements, setRequirements] = useState<TaskRequirement[]>([]);
  const [recommendations, setRecommendations] = useState<AttemptRecommendation[]>([]);
  const [answers, setAnswers] = useState<AttemptAnswer[]>([]);
  const [devices, setDevices] = useState<MeasuringDevice[]>([]);
  const [drafts, setDrafts] = useState<Record<string, AnswerDraft>>({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const [activeStep, setActiveStep] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [completeComments, setCompleteComments] = useState("");

  const loadAll = useCallback(async () => {
    if (!attemptId) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const attemptData = await getAttempt(attemptId);
      const [taskData, requirementsData, recommendationsData, answersData] =
        await Promise.all([
          getLabTask(attemptData.task_id),
          getTaskRequirements(attemptData.task_id),
          getAttemptRecommendations(attemptId),
          getAttemptAnswers(attemptId),
        ]);
      const [partData, parametersData] = await Promise.all([
        getPart(taskData.part_id),
        getPartParameters(taskData.part_id),
      ]);
      setAttempt(attemptData);
      setTask(taskData);
      const sortedRequirements = [...requirementsData].sort(
        (a, b) => a.requirement_order - b.requirement_order
      );
      setRequirements(sortedRequirements);
      setRecommendations(recommendationsData);
      setAnswers(answersData);
      setDrafts(buildDrafts(sortedRequirements, answersData));
      setPart(partData);
      setParameters(parametersData);
      setCompleteComments(attemptData.comments ?? "");
      if (attemptData.status !== "IN_PROGRESS") {
        navigate(labAttemptPath(attemptData.id), { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [attemptId, navigate]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    void getDevices({ limit: 500 })
      .then(setDevices)
      .catch(() => setDevices([]));
  }, []);

  const answersByParameter = useMemo(
    () => new Map(answers.map((answer) => [answer.part_parameter_id, answer])),
    [answers]
  );

  const recommendationsByParameter = useMemo(() => {
    const map = new Map<string, AttemptRecommendation[]>();
    for (const recommendation of recommendations) {
      const list = map.get(recommendation.part_parameter_id) ?? [];
      list.push(recommendation);
      map.set(recommendation.part_parameter_id, list);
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

  const partType = useMemo(
    () => partTypes.find((type) => type.id === part?.part_type_id),
    [partTypes, part]
  );

  const isDirty = (parameterId: string): boolean => {
    const draft = drafts[parameterId];
    const saved = answersByParameter.get(parameterId);
    if (!draft) {
      return false;
    }
    if (!saved) {
      return Boolean(draft.deviceId || draft.comment.trim());
    }
    return (
      draft.deviceId !== saved.selected_device_id ||
      draft.comment !== (saved.answer_comment ?? "")
    );
  };

  const dirtyParameters = requirements
    .map((requirement) => requirement.part_parameter_id)
    .filter((parameterId) => isDirty(parameterId));

  const saveParameters = async (parameterIds: string[]): Promise<number> => {
    if (!attemptId) {
      return 0;
    }
    let savedCount = 0;
    const errors: string[] = [];
    const updated = new Map<string, AttemptAnswer>();
    for (const parameterId of parameterIds) {
      const draft = drafts[parameterId];
      if (!draft || !draft.deviceId) {
        continue;
      }
      const saved = answersByParameter.get(parameterId);
      try {
        let result: AttemptAnswer;
        if (saved) {
          if (
            draft.deviceId === saved.selected_device_id &&
            draft.comment === (saved.answer_comment ?? "")
          ) {
            continue;
          }
          result = await updateAttemptAnswer(saved.id, {
            selected_device_id: draft.deviceId,
            answer_comment: draft.comment,
          });
        } else {
          result = await createAttemptAnswer(attemptId, {
            part_parameter_id: parameterId,
            selected_device_id: draft.deviceId,
            answer_comment: draft.comment,
          });
        }
        updated.set(result.part_parameter_id, result);
        savedCount += 1;
      } catch (err) {
        const requirement = requirements.find(
          (item) => item.part_parameter_id === parameterId
        );
        errors.push(
          `${requirement?.parameter_name ?? parameterId}: ${getErrorMessage(err)}`
        );
      }
    }
    if (updated.size > 0) {
      setAnswers((current) => {
        const next = current.filter(
          (answer) => !updated.has(answer.part_parameter_id)
        );
        return [...next, ...updated.values()];
      });
      setDrafts((current) => {
        const next = { ...current };
        for (const [parameterId, answer] of updated) {
          next[parameterId] = {
            deviceId: answer.selected_device_id,
            comment: answer.answer_comment ?? "",
          };
        }
        return next;
      });
    }
    if (errors.length > 0) {
      setActionError(errors.join("; "));
    }
    return savedCount;
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    setActionError(null);
    setInfoMessage(null);
    try {
      const count = await saveParameters(dirtyParameters);
      setInfoMessage(
        count > 0
          ? `Сохранено ответов: ${count}`
          : "Изменений для сохранения нет"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSingle = async (parameterId: string) => {
    setSaving(true);
    setActionError(null);
    setInfoMessage(null);
    try {
      const count = await saveParameters([parameterId]);
      setInfoMessage(count > 0 ? "Ответ сохранён" : "Изменений нет");
    } finally {
      setSaving(false);
    }
  };

  const handleGenerate = async () => {
    if (!attemptId) {
      return;
    }
    setGenerating(true);
    setActionError(null);
    setInfoMessage(null);
    try {
      const data = await generateAttemptRecommendations(attemptId);
      setRecommendations(data);
      setInfoMessage(
        data.length > 0
          ? `Экспертная система сформировала рекомендаций: ${data.length}`
          : "Экспертная система не подобрала средства измерений для требований задания"
      );
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  const goNext = async () => {
    if (activeStep === ANSWERS_STEP && dirtyParameters.length > 0) {
      setSaving(true);
      setActionError(null);
      try {
        await saveParameters(dirtyParameters);
      } finally {
        setSaving(false);
      }
    }
    setActiveStep((step) => Math.min(step + 1, STEPS.length - 1));
  };

  const handleComplete = async () => {
    if (!attemptId) {
      return;
    }
    setCompleting(true);
    setActionError(null);
    try {
      if (dirtyParameters.length > 0) {
        await saveParameters(dirtyParameters);
      }
      await completeAttempt(attemptId, { comments: completeComments || null });
      navigate(labAttemptPath(attemptId), { replace: true });
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setCompleting(false);
    }
  };

  const handleRefreshAnswers = async () => {
    if (!attemptId) {
      return;
    }
    try {
      const fresh = await getAttemptAnswers(attemptId);
      setAnswers(fresh);
      setDrafts(buildDrafts(requirements, fresh));
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  if (loading) {
    return <Loading message="Загрузка попытки..." />;
  }

  if (error || !attempt || !task) {
    return (
      <ErrorMessage
        message={error ?? "Попытка не найдена"}
        onRetry={loadAll}
      />
    );
  }

  const requiredRequirements = requirements.filter((item) => item.required);
  const missingRequired = requiredRequirements.filter(
    (item) => !answersByParameter.has(item.part_parameter_id)
  );

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <Stack spacing={2}>
            <Typography variant="h6">{task.name}</Typography>
            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
              <Chip size="small" label={task.code} variant="outlined" />
              <Chip size="small" color="info" label="Попытка в процессе" />
              {part && <Chip size="small" variant="outlined" label={`Деталь: ${part.code}`} />}
            </Stack>
            <Typography variant="body2" sx={{ whiteSpace: "pre-line" }}>
              {task.description ?? "Описание задания не задано"}
            </Typography>
            <Alert severity="info">
              Работа сохраняется по мере выполнения: ответы и рекомендации
              хранятся на сервере, поэтому незавершённую попытку можно
              продолжить позже.
            </Alert>
          </Stack>
        );
      case 1:
        return part ? (
          <PartDetails
            part={part}
            partType={partType}
            parameters={parameters}
            parameterTypes={parameterTypes}
            units={units}
          />
        ) : (
          <Alert severity="warning">Деталь задания не найдена</Alert>
        );
      case 2:
        return (
          <Stack spacing={2}>
            <Typography variant="body2" color="text.secondary">
              Условия измерения заданы требованиями задания. Они передаются в
              экспертную систему при подборе средств измерений.
            </Typography>
            <RequirementsPanel requirements={requirements} canEdit={false} />
          </Stack>
        );
      case 3:
        return (
          <Stack spacing={2}>
            <Typography variant="body2">
              Запустите существующую экспертную систему. Она подберёт средства
              измерений для каждого требования задания с учётом условий
              измерения, а результаты будут сохранены в попытке.
            </Typography>
            <Box>
              <Button
                variant="contained"
                startIcon={<BoltOutlinedIcon />}
                onClick={() => void handleGenerate()}
                disabled={generating}
              >
                {generating
                  ? "Экспертный подбор выполняется..."
                  : "Запустить экспертный подбор"}
              </Button>
            </Box>
            {recommendations.length > 0 && (
              <Alert severity="success" icon={<CheckCircleOutlineIcon />}>
                Рекомендации уже сформированы: {recommendations.length} записей.
                Повторный запуск не изменит сохранённые рекомендации.
              </Alert>
            )}
            {recommendations.length === 0 && !generating && (
              <Alert severity="warning">
                Рекомендации для этой попытки ещё не сформированы
              </Alert>
            )}
          </Stack>
        );
      case 4:
        return recommendations.length === 0 ? (
          <Alert severity="info">
            Сначала выполните экспертный подбор на предыдущем этапе
          </Alert>
        ) : (
          <Stack spacing={2}>
            {requirements.map((requirement) => {
              const items =
                recommendationsByParameter.get(requirement.part_parameter_id) ?? [];
              return (
                <Paper key={requirement.id} variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    {requirement.parameter_name ?? requirement.part_parameter_id}
                  </Typography>
                  {items.length === 0 ? (
                    <Alert severity="warning">
                      Рекомендации для параметра не сформированы
                    </Alert>
                  ) : (
                    <Stack spacing={1}>
                      {items.map((item) => (
                        <Box
                          key={item.id}
                          sx={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "center",
                            gap: 1,
                          }}
                        >
                          <Chip
                            size="small"
                            color={item.recommendation_rank === 1 ? "primary" : "default"}
                            label={`Ранг ${item.recommendation_rank}`}
                          />
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {item.device_name}
                          </Typography>
                          <Chip size="small" variant="outlined" label={item.device_code} />
                          {item.rule_code && (
                            <Chip
                              size="small"
                              variant="outlined"
                              color="secondary"
                              label={`Правило ${item.rule_code}`}
                            />
                          )}
                        </Box>
                      ))}
                    </Stack>
                  )}
                </Paper>
              );
            })}
          </Stack>
        );
      case 5:
        return recommendations.length === 0 ? (
          <Alert severity="info">
            Сначала выполните экспертный подбор на предыдущем этапе
          </Alert>
        ) : (
          <TableContainer component={Paper} variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Параметр</TableCell>
                  <TableCell>Средство измерения</TableCell>
                  <TableCell>Ранг</TableCell>
                  <TableCell>Правило</TableCell>
                  <TableCell>Обоснование</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recommendations.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.parameter_name ?? item.part_parameter_id}</TableCell>
                    <TableCell>
                      {item.device_name} ({item.device_code})
                    </TableCell>
                    <TableCell>{item.recommendation_rank}</TableCell>
                    <TableCell>{item.rule_code ?? "—"}</TableCell>
                    <TableCell sx={{ maxWidth: 420 }}>
                      {item.explanation ?? "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        );
      case ANSWERS_STEP:
        return (
          <Stack spacing={2}>
            <Alert severity="info">
              Для каждого требования выберите средство измерения и при
              необходимости добавьте комментарий. Верность ответа определяет
              экспертная система на сервере.
            </Alert>
            {requirements.map((requirement) => {
              const parameterId = requirement.part_parameter_id;
              const draft = drafts[parameterId] ?? { deviceId: "", comment: "" };
              const saved = answersByParameter.get(parameterId);
              const items = recommendationsByParameter.get(parameterId) ?? [];
              const dirty = isDirty(parameterId);
              return (
                <Paper key={requirement.id} variant="outlined" sx={{ p: 2 }}>
                  <Stack
                    direction="row"
                    spacing={1}
                    useFlexGap
                    sx={{ flexWrap: "wrap", alignItems: "center", mb: 1.5 }}
                  >
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {requirement.requirement_order}.{" "}
                      {requirement.parameter_name ?? parameterId}
                    </Typography>
                    <Chip
                      size="small"
                      color={requirement.required ? "warning" : "default"}
                      label={requirement.required ? "Обязательное" : "Необязательное"}
                    />
                    {saved && (
                      <Chip
                        size="small"
                        color={saved.is_correct ? "success" : "error"}
                        label={
                          saved.is_correct
                            ? `Сохранено: верно, ${formatScore(saved.score)}`
                            : `Сохранено: неверно, ${formatScore(saved.score)}`
                        }
                      />
                    )}
                  </Stack>

                  {items.length > 0 && (
                    <Box sx={{ mb: 1.5 }}>
                      <Typography variant="caption" color="text.secondary">
                        Рекомендации экспертной системы:
                      </Typography>
                      <Stack
                        direction="row"
                        spacing={1}
                        useFlexGap
                        sx={{ flexWrap: "wrap", mt: 0.5 }}
                      >
                        {items.map((item) => (
                          <Chip
                            key={item.id}
                            size="small"
                            variant="outlined"
                            label={`${item.recommendation_rank}. ${item.device_code} — ${item.device_name}`}
                          />
                        ))}
                      </Stack>
                    </Box>
                  )}

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        select
                        label="Выбранное средство измерения"
                        value={draft.deviceId}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [parameterId]: {
                              ...draft,
                              deviceId: event.target.value,
                            },
                          }))
                        }
                        fullWidth
                        size="small"
                      >
                        <MenuItem value="">Не выбрано</MenuItem>
                        {devices.map((device) => (
                          <MenuItem key={device.id} value={device.id}>
                            {device.code} — {device.name}
                          </MenuItem>
                        ))}
                      </TextField>
                    </Grid>
                    <Grid size={{ xs: 12, md: 6 }}>
                      <TextField
                        label="Комментарий к ответу"
                        value={draft.comment}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [parameterId]: {
                              ...draft,
                              comment: event.target.value,
                            },
                          }))
                        }
                        fullWidth
                        size="small"
                        multiline
                        minRows={1}
                      />
                    </Grid>
                  </Grid>

                  <Box sx={{ mt: 1.5, display: "flex", gap: 1, alignItems: "center" }}>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => void handleSaveSingle(parameterId)}
                      disabled={saving || !draft.deviceId || (!dirty && Boolean(saved))}
                    >
                      {saved ? "Сохранить изменения" : "Сохранить ответ"}
                    </Button>
                    {saved && draft.deviceId && deviceById.get(saved.selected_device_id) && (
                      <Typography variant="caption" color="text.secondary">
                        Текущий выбор: {saved.device_code} — {saved.device_name}
                      </Typography>
                    )}
                  </Box>
                </Paper>
              );
            })}
          </Stack>
        );
      case CHECK_STEP:
        return (
          <Stack spacing={2}>
            <Alert severity={missingRequired.length === 0 ? "success" : "warning"}>
              {missingRequired.length === 0
                ? "Все обязательные требования выполнены — попытку можно завершить"
                : `Не даны ответы на обязательные требования: ${missingRequired
                    .map(
                      (item) => item.parameter_name ?? item.part_parameter_id
                    )
                    .join(", ")}`}
            </Alert>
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
                        <TableCell>
                          {answer ? (
                            <Chip
                              size="small"
                              color="success"
                              label={`${answer.device_code} — ${answer.device_name}`}
                            />
                          ) : (
                            "Нет"
                          )}
                        </TableCell>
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
            <Box>
              <Button variant="outlined" onClick={() => void handleRefreshAnswers()}>
                Обновить данные проверки
              </Button>
            </Box>
          </Stack>
        );
      case FINISH_STEP:
        return (
          <Stack spacing={2}>
            <Typography variant="body2">
              Проверьте ответы перед завершением. После завершения попытки
              изменять ответы будет нельзя.
            </Typography>
            <Alert severity={missingRequired.length === 0 ? "success" : "warning"}>
              {missingRequired.length === 0
                ? "Обязательные требования выполнены"
                : `Осталось ответить на обязательные требования: ${missingRequired.length}`}
            </Alert>
            <TextField
              label="Комментарий к работе (необязательно)"
              value={completeComments}
              onChange={(event) => setCompleteComments(event.target.value)}
              multiline
              minRows={2}
              fullWidth
            />
            <Box>
              <Button
                variant="contained"
                color="success"
                startIcon={<CheckCircleOutlineIcon />}
                onClick={() => void handleComplete()}
                disabled={completing}
              >
                {completing ? "Завершение..." : "Завершить лабораторную работу"}
              </Button>
            </Box>
          </Stack>
        );
      default:
        return null;
    }
  };

  return (
    <>
      <PageTitle
        title="Выполнение лабораторной работы"
        subtitle={`${task.code} — ${task.name}`}
        actions={
          <>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate(ROUTES.labTasks)}
            >
              К заданиям
            </Button>
            <Button
              variant="outlined"
              startIcon={<SaveOutlinedIcon />}
              onClick={() => void handleSaveDraft()}
              disabled={saving || dirtyParameters.length === 0}
            >
              {saving ? "Сохранение..." : "Сохранить промежуточный результат"}
            </Button>
          </>
        }
      />

      {actionError && (
        <Box sx={{ mb: 2 }}>
          <ErrorMessage title="Ошибка операции" message={actionError} />
        </Box>
      )}
      {infoMessage && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setInfoMessage(null)}>
          {infoMessage}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper variant="outlined" sx={{ p: 2 }}>
            <Stepper activeStep={activeStep} orientation="vertical" nonLinear>
              {STEPS.map((label, index) => (
                <Step key={label} completed={index < activeStep}>
                  <StepButton onClick={() => setActiveStep(index)}>
                    {label}
                  </StepButton>
                </Step>
              ))}
            </Stepper>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Этап {activeStep + 1}. {STEPS[activeStep]}
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {renderStepContent()}
              <Divider sx={{ my: 2 }} />
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 1,
                  flexWrap: "wrap",
                }}
              >
                <Button
                  variant="outlined"
                  startIcon={<ArrowBackIcon />}
                  onClick={() => setActiveStep((step) => Math.max(step - 1, 0))}
                  disabled={activeStep === 0}
                >
                  Назад
                </Button>
                <Button
                  variant="contained"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => void goNext()}
                  disabled={activeStep === STEPS.length - 1 || saving}
                >
                  Далее
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  );
}
