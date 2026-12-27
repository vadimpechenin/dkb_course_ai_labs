import {
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import type { KnowledgeRuleDetail } from "../../types/rule";

interface RuleTableProps {
  rules: KnowledgeRuleDetail[];
  onRowClick?: (rule: KnowledgeRuleDetail) => void;
  selectedId?: string | null;
}

export default function RuleTable({
  rules,
  onRowClick,
  selectedId,
}: RuleTableProps) {
  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Код</TableCell>
            <TableCell>Наименование</TableCell>
            <TableCell>Тип правила</TableCell>
            <TableCell align="right">Приоритет</TableCell>
            <TableCell>Режим</TableCell>
            <TableCell align="right">Условий</TableCell>
            <TableCell align="right">Рекомендаций</TableCell>
            <TableCell>Статус</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rules.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                Правила не найдены
              </TableCell>
            </TableRow>
          ) : (
            rules.map((rule) => (
              <TableRow
                key={rule.id}
                hover={Boolean(onRowClick)}
                selected={selectedId === rule.id}
                onClick={() => onRowClick?.(rule)}
                sx={{ cursor: onRowClick ? "pointer" : "default" }}
              >
                <TableCell>
                  <Chip label={rule.code} size="small" variant="outlined" />
                </TableCell>
                <TableCell>{rule.name}</TableCell>
                <TableCell>{rule.rule_type ?? "—"}</TableCell>
                <TableCell align="right">{rule.priority}</TableCell>
                <TableCell>{rule.match_mode}</TableCell>
                <TableCell align="right">{rule.conditions.length}</TableCell>
                <TableCell align="right">{rule.recommendations.length}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    color={rule.is_active ? "success" : "default"}
                    label={rule.is_active ? "Активно" : "Отключено"}
                  />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
