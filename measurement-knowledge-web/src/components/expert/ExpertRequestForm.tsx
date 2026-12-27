import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControlLabel,
  Paper,
  Stack,
  Switch,
  Typography,
} from "@mui/material";

import type { Part, PartParameter, PartType } from "../../types/part";
import type { ParameterType, Unit } from "../../types/parameter";
import type { MeasurementContext } from "../../types/recommendation";
import { validateExpertRequest } from "../../utils/validators";
import MeasurementContextForm from "./MeasurementContextForm";
import ParameterSelector from "./ParameterSelector";
import PartSelector from "./PartSelector";

interface ExpertRequestFormProps {
  parts: Part[];
  partTypes: PartType[];
  partId: string | null;
  onPartChange: (partId: string | null) => void;
  parameters: PartParameter[];
  parametersLoading: boolean;
  parameterTypes: ParameterType[];
  units: Unit[];
  selectedParameterIds: string[];
  onSelectedParameterIdsChange: (ids: string[]) => void;
  context: MeasurementContext;
  onContextChange: (context: MeasurementContext) => void;
  includeAlternatives: boolean;
  onIncludeAlternativesChange: (value: boolean) => void;
  onSubmit: () => void;
  loading: boolean;
}

export default function ExpertRequestForm({
  parts,
  partTypes,
  partId,
  onPartChange,
  parameters,
  parametersLoading,
  parameterTypes,
  units,
  selectedParameterIds,
  onSelectedParameterIdsChange,
  context,
  onContextChange,
  includeAlternatives,
  onIncludeAlternativesChange,
  onSubmit,
  loading,
}: ExpertRequestFormProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = () => {
    const error = validateExpertRequest(partId ?? "", selectedParameterIds);
    if (error) {
      setValidationError(error);
      return;
    }
    setValidationError(null);
    onSubmit();
  };

  return (
    <Paper sx={{ p: 2.5 }}>
      <Typography variant="h6" gutterBottom>
        Исходные данные для подбора
      </Typography>
      <Stack spacing={2.5}>
        <PartSelector
          parts={parts}
          partTypes={partTypes}
          value={partId}
          onChange={(value) => {
            setValidationError(null);
            onPartChange(value);
          }}
          disabled={loading}
        />

        {parametersLoading ? (
          <Typography variant="body2" color="text.secondary">
            Загрузка параметров детали...
          </Typography>
        ) : (
          <ParameterSelector
            parameters={parameters}
            parameterTypes={parameterTypes}
            units={units}
            value={selectedParameterIds}
            onChange={(ids) => {
              setValidationError(null);
              onSelectedParameterIdsChange(ids);
            }}
            disabled={loading || !partId}
          />
        )}

        <Divider />

        <MeasurementContextForm
          context={context}
          onChange={onContextChange}
          disabled={loading}
        />

        <FormControlLabel
          control={
            <Switch
              size="small"
              checked={includeAlternatives}
              disabled={loading}
              onChange={(event) =>
                onIncludeAlternativesChange(event.target.checked)
              }
            />
          }
          label={
            <Typography variant="body2">
              Включать альтернативные варианты
            </Typography>
          }
        />

        {validationError && <Alert severity="warning">{validationError}</Alert>}

        <Box>
          <Button
            variant="contained"
            size="large"
            onClick={handleSubmit}
            disabled={loading}
            startIcon={
              loading ? <CircularProgress size={18} color="inherit" /> : undefined
            }
          >
            {loading ? "Подбор..." : "Подобрать средства измерений"}
          </Button>
        </Box>
      </Stack>
    </Paper>
  );
}
