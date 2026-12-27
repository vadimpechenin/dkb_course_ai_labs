import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  Typography,
} from "@mui/material";

import { checkHealth } from "../api/client";
import ErrorMessage from "../components/common/ErrorMessage";
import Loading from "../components/common/Loading";
import PageTitle from "../components/common/PageTitle";
import { useDevices } from "../hooks/useDevices";
import { useKnowledgeBase } from "../hooks/useKnowledgeBase";
import { useParts } from "../hooks/useParts";

interface StatCardProps {
  title: string;
  value: number;
  hint: string;
}

function StatCard({ title, value, hint }: StatCardProps) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="h4" sx={{ my: 0.5 }}>
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {hint}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const partsState = useParts();
  const devicesState = useDevices();
  const knowledgeState = useKnowledgeBase();
  const [healthy, setHealthy] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    void checkHealth().then((ok) => {
      if (!cancelled) {
        setHealthy(ok);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const loading =
    partsState.loading || devicesState.loading || knowledgeState.loading;
  const errors = [
    partsState.error,
    devicesState.error,
    knowledgeState.error,
  ].filter((error): error is string => Boolean(error));

  const reloadAll = () => {
    void partsState.reload();
    void devicesState.reload();
    void knowledgeState.reload();
  };

  return (
    <>
      <PageTitle
        title="Интеллектуальная система выбора средств измерений"
        subtitle="Обзор наполнения базы знаний и состояния системы"
        actions={
          healthy === null ? undefined : (
            <Chip
              color={healthy ? "success" : "error"}
              label={
                healthy
                  ? "Backend доступен"
                  : "Backend недоступен"
              }
            />
          )
        }
      />

      {loading ? (
        <Loading />
      ) : (
        <>
          {errors.length > 0 && (
            <Box sx={{ mb: 2 }}>
              <ErrorMessage message={errors.join("; ")} onRetry={reloadAll} />
            </Box>
          )}

          {healthy === false && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Проверьте, что backend запущен по адресу, указанному в
              VITE_API_BASE_URL.
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StatCard
                title="Детали"
                value={partsState.parts.length}
                hint={`Типов деталей: ${partsState.partTypes.length}`}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StatCard
                title="Средства измерений"
                value={devicesState.devices.length}
                hint={`Категорий приборов: ${devicesState.categories.length}`}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StatCard
                title="Методы измерения"
                value={knowledgeState.methods.length}
                hint="Справочник методов контроля"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StatCard
                title="Правила экспертной системы"
                value={knowledgeState.rules.length}
                hint={`Активных: ${knowledgeState.rules.filter((rule) => rule.is_active).length}`}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StatCard
                title="Типы параметров контроля"
                value={knowledgeState.parameterTypes.length}
                hint={`Единиц измерения: ${knowledgeState.units.length}`}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <StatCard
                title="Источники данных"
                value={knowledgeState.dataSources.length}
                hint="Нормативные документы и литература"
              />
            </Grid>
          </Grid>
        </>
      )}
    </>
  );
}
