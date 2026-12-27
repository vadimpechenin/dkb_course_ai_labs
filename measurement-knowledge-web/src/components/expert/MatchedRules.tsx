import { Box, Chip, Typography } from "@mui/material";

import type { MatchedRule } from "../../types/recommendation";

interface MatchedRulesProps {
  rules: MatchedRule[];
}

export default function MatchedRules({ rules }: MatchedRulesProps) {
  if (rules.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        Ни одно правило не сработало
      </Typography>
    );
  }

  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}>
      <Typography variant="caption" color="text.secondary">
        Сработавшие правила:
      </Typography>
      {rules.map((rule) => (
        <Chip
          key={rule.rule_id}
          size="small"
          color="secondary"
          variant="outlined"
          label={`${rule.rule_code} — ${rule.rule_name} (приоритет ${rule.priority})`}
        />
      ))}
    </Box>
  );
}
