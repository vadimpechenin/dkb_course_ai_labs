import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";

import type { DeviceRecommendation } from "../../types/recommendation";
import { RECOMMENDATION_TYPE_LABELS } from "../../utils/constants";
import { formatScore } from "../../utils/formatters";

interface RecommendationCardProps {
  recommendation: DeviceRecommendation;
}

export default function RecommendationCard({
  recommendation,
}: RecommendationCardProps) {
  const isPrimary = recommendation.recommendation_type === "PRIMARY";

  return (
    <Card variant="outlined">
      <CardContent>
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1,
            mb: 1,
          }}
        >
          <Chip
            size="small"
            color={isPrimary ? "primary" : "default"}
            label={
              RECOMMENDATION_TYPE_LABELS[recommendation.recommendation_type] ??
              recommendation.recommendation_type
            }
          />
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {recommendation.device_name}
          </Typography>
          <Chip
            size="small"
            variant="outlined"
            label={recommendation.device_code}
          />
        </Box>

        <Stack
          direction="row"
          spacing={3}
          useFlexGap
          sx={{ mb: 1, flexWrap: "wrap" }}
        >
          <Typography variant="body2" color="text.secondary">
            Производитель: {recommendation.manufacturer ?? "—"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Ранг: {recommendation.recommendation_rank}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Уверенность: {formatScore(recommendation.confidence_score)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Правило: {recommendation.rule_code ?? "—"}
          </Typography>
        </Stack>

        {recommendation.explanation && (
          <Typography variant="body2" sx={{ mb: 1 }}>
            {recommendation.explanation}
          </Typography>
        )}

        {recommendation.checks.length > 0 && (
          <>
            <Divider sx={{ my: 1 }} />
            <Typography variant="caption" color="text.secondary">
              Проверки пригодности
            </Typography>
            <List dense disablePadding>
              {recommendation.checks.map((check, index) => (
                <ListItem key={index} disableGutters sx={{ py: 0 }}>
                  <ListItemText
                    primary={`• ${check}`}
                    slotProps={{ primary: { variant: "body2" } }}
                  />
                </ListItem>
              ))}
            </List>
          </>
        )}
      </CardContent>
    </Card>
  );
}
