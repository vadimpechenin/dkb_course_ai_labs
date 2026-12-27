import { useEffect, useState } from "react";
import { Box, Button, Grid, Stack } from "@mui/material";

import { getParameterTypes } from "../api/parameters";
import { getUnits } from "../api/units";
import ConfirmDialog from "../components/common/ConfirmDialog";
import ErrorMessage from "../components/common/ErrorMessage";
import Loading from "../components/common/Loading";
import PageTitle from "../components/common/PageTitle";
import ExpertRequestForm from "../components/expert/ExpertRequestForm";
import RecommendationResults from "../components/expert/RecommendationResults";
import { usePartParameters, useParts } from "../hooks/useParts";
import { useRecommendations } from "../hooks/useRecommendations";
import type { ParameterType, Unit } from "../types/parameter";
import type { MeasurementContext } from "../types/recommendation";
import { DEFAULT_CONTEXT } from "../utils/constants";
import { buildExpertRequest } from "../utils/validators";

export default function ExpertSelectionPage() {
  const { parts, partTypes, loading: partsLoading, error: partsError, reload } =
    useParts();
  const [partId, setPartId] = useState<string | null>(null);
  const { parameters, loading: parametersLoading } = usePartParameters(partId);
  const [selectedParameterIds, setSelectedParameterIds] = useState<string[]>([]);
  const [context, setContext] = useState<MeasurementContext>(DEFAULT_CONTEXT);
  const [includeAlternatives, setIncludeAlternatives] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);

  const [parameterTypes, setParameterTypes] = useState<ParameterType[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);

  const {
    result,
    loading: recommendLoading,
    error: recommendError,
    recommend,
    reset,
  } = useRecommendations();

  useEffect(() => {
    void Promise.all([getParameterTypes(), getUnits()])
      .then(([typesData, unitsData]) => {
        setParameterTypes(typesData);
        setUnits(unitsData);
      })
      .catch(() => {
        setParameterTypes([]);
        setUnits([]);
      });
  }, []);

  useEffect(() => {
    setSelectedParameterIds(parameters.map((parameter) => parameter.id));
  }, [parameters]);

  const handlePartChange = (value: string | null) => {
    setPartId(value);
    reset();
  };

  const handleSubmit = () => {
    if (!partId) {
      return;
    }
    void recommend(
      buildExpertRequest(partId, selectedParameterIds, context, includeAlternatives)
    );
  };

  const handleReset = () => {
    setPartId(null);
    setSelectedParameterIds([]);
    setContext(DEFAULT_CONTEXT);
    setIncludeAlternatives(true);
    reset();
    setConfirmReset(false);
  };

  return (
    <>
      <PageTitle
        title="Экспертный подбор средств измерений"
        subtitle="Выберите деталь, контролируемые параметры и условия измерения, затем запустите экспертную систему"
        actions={
          <Button variant="outlined" onClick={() => setConfirmReset(true)}>
            Сбросить форму
          </Button>
        }
      />

      {partsLoading ? (
        <Loading />
      ) : partsError ? (
        <ErrorMessage message={partsError} onRetry={reload} />
      ) : (
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 5 }}>
            <ExpertRequestForm
              parts={parts}
              partTypes={partTypes}
              partId={partId}
              onPartChange={handlePartChange}
              parameters={parameters}
              parametersLoading={parametersLoading}
              parameterTypes={parameterTypes}
              units={units}
              selectedParameterIds={selectedParameterIds}
              onSelectedParameterIdsChange={setSelectedParameterIds}
              context={context}
              onContextChange={setContext}
              includeAlternatives={includeAlternatives}
              onIncludeAlternativesChange={setIncludeAlternatives}
              onSubmit={handleSubmit}
              loading={recommendLoading}
            />
          </Grid>

          <Grid size={{ xs: 12, lg: 7 }}>
            <Stack spacing={2}>
              {recommendLoading && <Loading message="Выполняется экспертный подбор..." />}
              {recommendError && (
                <ErrorMessage
                  title="Ошибка экспертной системы"
                  message={recommendError}
                />
              )}
              {!recommendLoading && !recommendError && result && (
                <RecommendationResults result={result} />
              )}
              {!recommendLoading && !recommendError && !result && (
                <Box
                  sx={{
                    p: 4,
                    textAlign: "center",
                    color: "text.secondary",
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 2,
                  }}
                >
                  Заполните форму и нажмите «Подобрать средства измерений» —
                  здесь появятся рекомендуемые приборы с обоснованием.
                </Box>
              )}
            </Stack>
          </Grid>
        </Grid>
      )}

      <ConfirmDialog
        open={confirmReset}
        title="Сбросить форму?"
        message="Выбранная деталь, параметры и условия измерения будут очищены, результаты подбора скрыты."
        confirmLabel="Сбросить"
        onConfirm={handleReset}
        onCancel={() => setConfirmReset(false)}
      />
    </>
  );
}
