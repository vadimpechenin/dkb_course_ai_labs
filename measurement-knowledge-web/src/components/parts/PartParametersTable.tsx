import { useMemo } from "react";
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import type { PartParameter } from "../../types/part";
import type { ParameterType, Unit } from "../../types/parameter";
import { formatNumber, formatTolerance } from "../../utils/formatters";

interface PartParametersTableProps {
  parameters: PartParameter[];
  parameterTypes: ParameterType[];
  units: Unit[];
}

export default function PartParametersTable({
  parameters,
  parameterTypes,
  units,
}: PartParametersTableProps) {
  const typeNames = useMemo(
    () => new Map(parameterTypes.map((type) => [type.id, type.name])),
    [parameterTypes]
  );
  const unitSymbols = useMemo(
    () => new Map(units.map((unit) => [unit.id, unit.symbol])),
    [units]
  );

  return (
    <>
      <Typography variant="subtitle1" sx={{ mt: 3, mb: 1 }}>
        Контролируемые параметры
      </Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Параметр</TableCell>
              <TableCell>Тип параметра</TableCell>
              <TableCell align="right">Номинал</TableCell>
              <TableCell align="right">Допуск</TableCell>
              <TableCell>Ед.</TableCell>
              <TableCell>Поверхность</TableCell>
              <TableCell>Зона контроля</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {parameters.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                  Параметры не заданы
                </TableCell>
              </TableRow>
            ) : (
              parameters.map((parameter) => (
                <TableRow key={parameter.id}>
                  <TableCell>{parameter.parameter_name}</TableCell>
                  <TableCell>
                    {typeNames.get(parameter.parameter_type_id) ?? "—"}
                  </TableCell>
                  <TableCell align="right">
                    {formatNumber(parameter.nominal_value)}
                  </TableCell>
                  <TableCell align="right">
                    {formatTolerance(parameter)}
                  </TableCell>
                  <TableCell>
                    {unitSymbols.get(parameter.unit_id) ?? "—"}
                  </TableCell>
                  <TableCell>{parameter.surface_type ?? "—"}</TableCell>
                  <TableCell>{parameter.measurement_zone ?? "—"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
