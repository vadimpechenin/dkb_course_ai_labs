import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";

import { getErrorMessage } from "../../api/client";
import { createTaskRequirement, updateTaskRequirement } from "../../api/labTasks";
import type { TaskRequirement } from "../../types/lab";
import type { PartParameter } from "../../types/part";
import type { MeasurementContext } from "../../types/recommendation";
import {
  ACCESSIBILITY_OPTIONS,
  DEVICE_ERROR_CHECK_OPTIONS,
  INSPECTION_STAGE_OPTIONS,
  MEASUREMENT_SCOPE_OPTIONS,
} from "../../utils/constants";

interface RequirementFormDialogProps {
  open: boolean;
  taskId: string;
  requirement: TaskRequirement | null;
  parameters: PartParameter[];
  onClose: () => void;
  onSaved: () => void;
}

const BOOL_OPTIONS = [
  { value: "", label: "Не задано" },
  { value: "true", label: "Да" },
  { value: "false", label: "Нет" },
];

type TriState = "" | "true" | "false";

const toTriState = (value: boolean | undefined): TriState =>
  value === undefined ? "" : value ? "true" : "false";

const fromTriState = (value: TriState): boolean | undefined =>
  value === "" ? undefined : value === "true";

export default function RequirementFormDialog({
  open,
  taskId,
  requirement,
  parameters,
  onClose,
  onSaved,
}: RequirementFormDialogProps) {
  const [parameterId, setParameterId] = useState("");
  const [order, setOrder] = useState(1);
  const [required, setRequired] = useState(true);

  const [accessibility, setAccessibility] = useState("");
  const [contactAllowed, setContactAllowed] = useState<TriState>("");
  const [contactRequired, setContactRequired] = useState<TriState>("");
  const [inspectionStage, setInspectionStage] = useState("");
  const [measurementScope, setMeasurementScope] = useState("");
  const [multipleFeatures, setMultipleFeatures] = useState<TriState>("");
  const [rotationAvailable, setRotationAvailable] = useState<TriState>("");
  const [deviceErrorCheck, setDeviceErrorCheck] = useState("");
  const [datumFeature, setDatumFeature] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const context: MeasurementContext = requirement?.additional_condition ?? {};
    setParameterId(requirement?.part_parameter_id ?? parameters[0]?.id ?? "");
    setOrder(requirement?.requirement_order ?? 1);
    setRequired(requirement?.required ?? true);
    setAccessibility(context.accessibility ?? "");
    setContactAllowed(toTriState(context.contact_allowed));
    setContactRequired(toTriState(context.contact_required));
    setInspectionStage(context.inspection_stage ?? "");
    setMeasurementScope(context.measurement_scope ?? "");
    setMultipleFeatures(toTriState(context.multiple_features));
    setRotationAvailable(toTriState(context.rotation_available));
    setDeviceErrorCheck(context.device_error_check ?? "");
    setDatumFeature(context.datum_feature ?? "");
    setError(null);
  }, [open, requirement, parameters]);

  const buildContext = (): MeasurementContext | null => {
    const context: MeasurementContext = {};
    if (accessibility) context.accessibility = accessibility;
    const contactAllowedValue = fromTriState(contactAllowed);
    if (contactAllowedValue !== undefined) context.contact_allowed = contactAllowedValue;
    const contactRequiredValue = fromTriState(contactRequired);
    if (contactRequiredValue !== undefined) context.contact_required = contactRequiredValue;
    if (inspectionStage) context.inspection_stage = inspectionStage;
    if (measurementScope) context.measurement_scope = measurementScope;
    const multipleFeaturesValue = fromTriState(multipleFeatures);
    if (multipleFeaturesValue !== undefined) context.multiple_features = multipleFeaturesValue;
    const rotationValue = fromTriState(rotationAvailable);
    if (rotationValue !== undefined) context.rotation_available = rotationValue;
    if (deviceErrorCheck) context.device_error_check = deviceErrorCheck;
    if (datumFeature.trim()) context.datum_feature = datumFeature.trim();
    return Object.keys(context).length > 0 ? context : null;
  };

  const handleSave = async () => {
    if (!parameterId) {
      setError("Выберите контролируемый параметр детали");
      return;
    }
    if (!Number.isInteger(order) || order < 1) {
      setError("Порядковый номер требования должен быть целым числом от 1");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        part_parameter_id: parameterId,
        requirement_order: order,
        required,
        additional_condition: buildContext(),
      };
      if (requirement) {
        await updateTaskRequirement(requirement.id, payload);
      } else {
        await createTaskRequirement(taskId, payload);
      }
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {requirement ? "Редактирование требования" : "Новое требование задания"}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                select
                label="Контролируемый параметр детали"
                value={parameterId}
                onChange={(event) => setParameterId(event.target.value)}
                required
                fullWidth
              >
                {parameters.map((parameter) => (
                  <MenuItem key={parameter.id} value={parameter.id}>
                    {parameter.parameter_name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField
                label="Порядок"
                type="number"
                value={order}
                onChange={(event) => setOrder(Number(event.target.value))}
                slotProps={{ htmlInput: { min: 1, step: 1 } }}
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={required}
                    onChange={(event) => setRequired(event.target.checked)}
                  />
                }
                label="Обязательное"
              />
            </Grid>
          </Grid>

          <Typography variant="subtitle2" color="text.secondary">
            Условия измерения (передаются в экспертную систему как контекст требования)
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                label="Доступность"
                value={accessibility}
                onChange={(event) => setAccessibility(event.target.value)}
                fullWidth
              >
                <MenuItem value="">Не задано</MenuItem>
                {ACCESSIBILITY_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                label="Этап контроля"
                value={inspectionStage}
                onChange={(event) => setInspectionStage(event.target.value)}
                fullWidth
              >
                <MenuItem value="">Не задано</MenuItem>
                {INSPECTION_STAGE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                label="Объём контроля"
                value={measurementScope}
                onChange={(event) => setMeasurementScope(event.target.value)}
                fullWidth
              >
                <MenuItem value="">Не задано</MenuItem>
                {MEASUREMENT_SCOPE_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                label="Контактный контроль разрешён"
                value={contactAllowed}
                onChange={(event) =>
                  setContactAllowed(event.target.value as TriState)
                }
                fullWidth
              >
                {BOOL_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                label="Требуется контактный метод"
                value={contactRequired}
                onChange={(event) =>
                  setContactRequired(event.target.value as TriState)
                }
                fullWidth
              >
                {BOOL_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                label="Проверка погрешности"
                value={deviceErrorCheck}
                onChange={(event) => setDeviceErrorCheck(event.target.value)}
                fullWidth
              >
                <MenuItem value="">Не задано</MenuItem>
                {DEVICE_ERROR_CHECK_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                label="Несколько однотипных элементов"
                value={multipleFeatures}
                onChange={(event) =>
                  setMultipleFeatures(event.target.value as TriState)
                }
                fullWidth
              >
                {BOOL_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                select
                label="Доступно вращение детали"
                value={rotationAvailable}
                onChange={(event) =>
                  setRotationAvailable(event.target.value as TriState)
                }
                fullWidth
              >
                {BOOL_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Базовая поверхность"
                value={datumFeature}
                onChange={(event) => setDatumFeature(event.target.value)}
                placeholder="например, BLADE_LOCK"
                fullWidth
              />
            </Grid>
          </Grid>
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
