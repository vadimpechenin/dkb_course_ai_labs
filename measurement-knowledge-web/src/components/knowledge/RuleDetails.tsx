import { useMemo } from "react";
import {
  Box,
  Chip,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import type { MeasuringDevice } from "../../types/device";
import type { KnowledgeRuleDetail } from "../../types/rule";
import type { DataSource } from "../../types/dataSource";
import {
  FIELD_NAME_LABELS,
  OPERATOR_LABELS,
  RECOMMENDATION_TYPE_LABELS,
} from "../../utils/constants";
import { formatConditionValue, formatScore } from "../../utils/formatters";

interface RuleDetailsProps {
  rule: KnowledgeRuleDetail;
  devices: MeasuringDevice[];
  dataSources: DataSource[];
}

export default function RuleDetails({
  rule,
  devices,
  dataSources,
}: RuleDetailsProps) {
  const deviceNames = useMemo(
    () =>
      new Map(
        devices.map((device) => [
          device.id,
          `${device.code} — ${device.name}`,
        ])
      ),
    [devices]
  );
  const sourceTitle = useMemo(
    () =>
      dataSources.find((source) => source.id === rule.source_id)?.title ?? null,
    [dataSources, rule.source_id]
  );

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 1,
          mb: 1,
        }}
      >
        <Typography variant="h6">{rule.name}</Typography>
        <Chip label={rule.code} size="small" color="primary" variant="outlined" />
        <Chip
          size="small"
          color={rule.is_active ? "success" : "default"}
          label={rule.is_active ? "Активно" : "Отключено"}
        />
      </Box>
      {rule.description && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {rule.description}
        </Typography>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
          gap: 2,
          mb: 2,
        }}
      >
        <Box>
          <Typography variant="caption" color="text.secondary">
            Приоритет
          </Typography>
          <Typography variant="body2">{rule.priority}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Режим объединения условий
          </Typography>
          <Typography variant="body2">{rule.match_mode}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Тип правила
          </Typography>
          <Typography variant="body2">{rule.rule_type ?? "—"}</Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.secondary">
            Источник данных
          </Typography>
          <Typography variant="body2">{sourceTitle ?? "—"}</Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 2 }} />

      <Typography variant="subtitle1" gutterBottom>
        Условия срабатывания
      </Typography>
      <TableContainer component={Paper} variant="outlined" sx={{ mb: 3 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Группа</TableCell>
              <TableCell>Признак</TableCell>
              <TableCell>Оператор</TableCell>
              <TableCell>Значение</TableCell>
              <TableCell>Описание</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rule.conditions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                  Условия не заданы
                </TableCell>
              </TableRow>
            ) : (
              rule.conditions.map((condition) => (
                <TableRow key={condition.id}>
                  <TableCell>{condition.condition_group}</TableCell>
                  <TableCell>
                    {FIELD_NAME_LABELS[condition.field_name] ??
                      condition.field_name}
                  </TableCell>
                  <TableCell>
                    {OPERATOR_LABELS[condition.operator] ?? condition.operator}
                  </TableCell>
                  <TableCell>
                    {formatConditionValue(condition.value)}
                  </TableCell>
                  <TableCell>{condition.description ?? "—"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Typography variant="subtitle1" gutterBottom>
        Рекомендуемые средства измерений
      </Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell align="right">Ранг</TableCell>
              <TableCell>Прибор</TableCell>
              <TableCell>Тип рекомендации</TableCell>
              <TableCell align="right">Уверенность</TableCell>
              <TableCell>Обоснование</TableCell>
              <TableCell>Статус</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rule.recommendations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                  Рекомендации не заданы
                </TableCell>
              </TableRow>
            ) : (
              rule.recommendations.map((recommendation) => (
                <TableRow key={recommendation.id}>
                  <TableCell align="right">
                    {recommendation.recommendation_rank}
                  </TableCell>
                  <TableCell>
                    {deviceNames.get(recommendation.device_id) ??
                      recommendation.device_id}
                  </TableCell>
                  <TableCell>
                    {RECOMMENDATION_TYPE_LABELS[
                      recommendation.recommendation_type
                    ] ?? recommendation.recommendation_type}
                  </TableCell>
                  <TableCell align="right">
                    {formatScore(recommendation.confidence_score)}
                  </TableCell>
                  <TableCell>{recommendation.explanation ?? "—"}</TableCell>
                  <TableCell>
                    {recommendation.is_active ? "Активна" : "Отключена"}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
