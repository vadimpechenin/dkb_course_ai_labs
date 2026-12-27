import { Alert, Box, Chip, Paper, Stack, Typography } from "@mui/material";

import type { ExpertRecommendResponse } from "../../types/recommendation";
import { formatNumber } from "../../utils/formatters";
import MatchedRules from "./MatchedRules";
import RecommendationCard from "./RecommendationCard";

interface RecommendationResultsProps {
  result: ExpertRecommendResponse;
}

export default function RecommendationResults({
  result,
}: RecommendationResultsProps) {
  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Рекомендации для детали {result.part_code} — {result.part_name}
      </Typography>

      {result.items.length === 0 ? (
        <Alert severity="info">
          Для выбранных параметров рекомендации не сформированы
        </Alert>
      ) : (
        <Stack spacing={3}>
          {result.items.map((item) => (
            <Paper key={item.part_parameter_id} sx={{ p: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 1,
                  mb: 1,
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {item.parameter_name}
                </Typography>
                {item.parameter_type_code && (
                  <Chip
                    size="small"
                    variant="outlined"
                    label={item.parameter_type_code}
                  />
                )}
                <Typography variant="body2" color="text.secondary">
                  Номинал: {formatNumber(item.nominal_value)}{" "}
                  {item.unit_code ?? ""}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Допуск: {formatNumber(item.tolerance_value)}
                </Typography>
              </Box>

              <Box sx={{ mb: 2 }}>
                <MatchedRules rules={item.matched_rules} />
              </Box>

              {item.recommendations.length === 0 ? (
                <Alert severity="warning">
                  Ни один прибор из базы знаний не подтвердил пригодность для
                  этого параметра
                </Alert>
              ) : (
                <Stack spacing={1.5}>
                  {item.recommendations.map((recommendation) => (
                    <RecommendationCard
                      key={`${item.part_parameter_id}-${recommendation.device_id}-${recommendation.rule_id ?? "none"}`}
                      recommendation={recommendation}
                    />
                  ))}
                </Stack>
              )}
            </Paper>
          ))}
        </Stack>
      )}
    </Box>
  );
}
