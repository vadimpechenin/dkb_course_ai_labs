import { useMemo } from "react";
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import type { PartParameter } from "../../types/part";
import type { ParameterType, Unit } from "../../types/parameter";
import { formatNumber, formatTolerance } from "../../utils/formatters";

interface ParameterSelectorProps {
  parameters: PartParameter[];
  parameterTypes: ParameterType[];
  units: Unit[];
  value: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
}

export default function ParameterSelector({
  parameters,
  parameterTypes,
  units,
  value,
  onChange,
  disabled = false,
}: ParameterSelectorProps) {
  const typeNames = useMemo(
    () => new Map(parameterTypes.map((type) => [type.id, type.name])),
    [parameterTypes]
  );
  const unitSymbols = useMemo(
    () => new Map(units.map((unit) => [unit.id, unit.symbol])),
    [units]
  );

  const selectedSet = useMemo(() => new Set(value), [value]);
  const allSelected =
    parameters.length > 0 && parameters.every((p) => selectedSet.has(p.id));

  const toggle = (id: string, checked: boolean) => {
    if (checked) {
      onChange([...value, id]);
    } else {
      onChange(value.filter((item) => item !== id));
    }
  };

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1,
        }}
      >
        <Typography variant="subtitle2">
          Контролируемые параметры
        </Typography>
        <Button
          size="small"
          disabled={disabled || parameters.length === 0}
          onClick={() =>
            onChange(allSelected ? [] : parameters.map((p) => p.id))
          }
        >
          {allSelected ? "Снять все" : "Выбрать все"}
        </Button>
      </Box>
      <Paper variant="outlined">
        {parameters.length === 0 ? (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ p: 2, textAlign: "center" }}
          >
            Для выбранной детали параметры не заданы
          </Typography>
        ) : (
          <Stack divider={<Box sx={{ borderTop: 1, borderColor: "divider" }} />}>
            {parameters.map((parameter) => (
              <FormControlLabel
                key={parameter.id}
                sx={{ mx: 1, my: 0.5, alignItems: "center" }}
                control={
                  <Checkbox
                    size="small"
                    disabled={disabled}
                    checked={selectedSet.has(parameter.id)}
                    onChange={(event) =>
                      toggle(parameter.id, event.target.checked)
                    }
                  />
                }
                label={
                  <Box sx={{ py: 0.5 }}>
                    <Typography variant="body2">
                      {parameter.parameter_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {typeNames.get(parameter.parameter_type_id) ?? "—"}
                      {" · номинал "}
                      {formatNumber(parameter.nominal_value)}
                      {` ${unitSymbols.get(parameter.unit_id) ?? ""}`}
                      {" · допуск "}
                      {formatTolerance(parameter)}
                    </Typography>
                  </Box>
                }
              />
            ))}
          </Stack>
        )}
      </Paper>
    </Box>
  );
}
