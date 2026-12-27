import {
  Box,
  FormControlLabel,
  MenuItem,
  Switch,
  TextField,
  Typography,
} from "@mui/material";

import type { MeasurementContext } from "../../types/recommendation";
import {
  ACCESSIBILITY_OPTIONS,
  DEVICE_ERROR_CHECK_OPTIONS,
  INSPECTION_STAGE_OPTIONS,
  MEASUREMENT_SCOPE_OPTIONS,
} from "../../utils/constants";

interface MeasurementContextFormProps {
  context: MeasurementContext;
  onChange: (context: MeasurementContext) => void;
  disabled?: boolean;
}

interface SelectFieldProps {
  label: string;
  value: string | undefined;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  disabled?: boolean;
}

function SelectField({
  label,
  value,
  options,
  onChange,
  disabled,
}: SelectFieldProps) {
  return (
    <TextField
      select
      size="small"
      fullWidth
      label={label}
      value={value ?? ""}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </TextField>
  );
}

interface SwitchFieldProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

function SwitchField({ label, checked, onChange, disabled }: SwitchFieldProps) {
  return (
    <FormControlLabel
      control={
        <Switch
          size="small"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
        />
      }
      label={<Typography variant="body2">{label}</Typography>}
      sx={{ m: 0 }}
    />
  );
}

export default function MeasurementContextForm({
  context,
  onChange,
  disabled = false,
}: MeasurementContextFormProps) {
  const update = <K extends keyof MeasurementContext>(
    key: K,
    value: MeasurementContext[K]
  ) => {
    onChange({ ...context, [key]: value });
  };

  return (
    <Box>
      <Typography variant="subtitle2" gutterBottom>
        Условия измерения
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 2,
        }}
      >
        <SelectField
          label="Доступность поверхности"
          value={context.accessibility}
          options={ACCESSIBILITY_OPTIONS}
          disabled={disabled}
          onChange={(value) => update("accessibility", value)}
        />
        <SelectField
          label="Этап контроля"
          value={context.inspection_stage}
          options={INSPECTION_STAGE_OPTIONS}
          disabled={disabled}
          onChange={(value) => update("inspection_stage", value)}
        />
        <SelectField
          label="Объём контроля"
          value={context.measurement_scope}
          options={MEASUREMENT_SCOPE_OPTIONS}
          disabled={disabled}
          onChange={(value) => update("measurement_scope", value)}
        />
        <SelectField
          label="Проверка погрешности"
          value={context.device_error_check}
          options={DEVICE_ERROR_CHECK_OPTIONS}
          disabled={disabled}
          onChange={(value) => update("device_error_check", value)}
        />
        <TextField
          size="small"
          fullWidth
          label="Базовая поверхность (необязательно)"
          value={context.datum_feature ?? ""}
          disabled={disabled}
          onChange={(event) =>
            update("datum_feature", event.target.value || undefined)
          }
        />
      </Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 1,
          mt: 2,
        }}
      >
        <SwitchField
          label="Контактный контроль разрешён"
          checked={context.contact_allowed ?? true}
          disabled={disabled}
          onChange={(checked) => update("contact_allowed", checked)}
        />
        <SwitchField
          label="Требуется контактный метод"
          checked={context.contact_required ?? false}
          disabled={disabled}
          onChange={(checked) => update("contact_required", checked)}
        />
        <SwitchField
          label="Несколько однотипных элементов"
          checked={context.multiple_features ?? false}
          disabled={disabled}
          onChange={(checked) => update("multiple_features", checked)}
        />
        <SwitchField
          label="Доступно вращение детали"
          checked={context.rotation_available ?? false}
          disabled={disabled}
          onChange={(checked) => update("rotation_available", checked)}
        />
      </Box>
    </Box>
  );
}
