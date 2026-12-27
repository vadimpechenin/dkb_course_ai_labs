import { useMemo } from "react";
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

import type { Part, PartType } from "../../types/part";
import { formatDimension, formatNumber } from "../../utils/formatters";

interface PartTableProps {
  parts: Part[];
  partTypes: PartType[];
  onRowClick?: (part: Part) => void;
  selectedId?: string | null;
}

export default function PartTable({
  parts,
  partTypes,
  onRowClick,
  selectedId,
}: PartTableProps) {
  const typeNames = useMemo(
    () => new Map(partTypes.map((type) => [type.id, type.name])),
    [partTypes]
  );

  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Код</TableCell>
            <TableCell>Наименование</TableCell>
            <TableCell>Тип детали</TableCell>
            <TableCell>Материал</TableCell>
            <TableCell align="right">Длина</TableCell>
            <TableCell align="right">Ширина</TableCell>
            <TableCell align="right">Высота</TableCell>
            <TableCell align="right">Масса, кг</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {parts.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                Детали не найдены
              </TableCell>
            </TableRow>
          ) : (
            parts.map((part) => (
              <TableRow
                key={part.id}
                hover={Boolean(onRowClick)}
                selected={selectedId === part.id}
                onClick={() => onRowClick?.(part)}
                sx={{ cursor: onRowClick ? "pointer" : "default" }}
              >
                <TableCell>
                  <Chip label={part.code} size="small" variant="outlined" />
                </TableCell>
                <TableCell>{part.name}</TableCell>
                <TableCell>{typeNames.get(part.part_type_id) ?? "—"}</TableCell>
                <TableCell>{part.material ?? "—"}</TableCell>
                <TableCell align="right">
                  {formatDimension(part.length_mm)}
                </TableCell>
                <TableCell align="right">
                  {formatDimension(part.width_mm)}
                </TableCell>
                <TableCell align="right">
                  {formatDimension(part.height_mm)}
                </TableCell>
                <TableCell align="right">{formatNumber(part.mass_kg)}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
