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

import type { DeviceCapability } from "../../types/device";
import type { ParameterType } from "../../types/parameter";
import { formatBoolean, formatNumber } from "../../utils/formatters";

interface DeviceCapabilitiesProps {
  capabilities: DeviceCapability[];
  parameterTypes: ParameterType[];
}

export default function DeviceCapabilities({
  capabilities,
  parameterTypes,
}: DeviceCapabilitiesProps) {
  const typeNames = useMemo(
    () => new Map(parameterTypes.map((type) => [type.id, type.name])),
    [parameterTypes]
  );

  return (
    <>
      <Typography variant="subtitle1" sx={{ mt: 3, mb: 1 }}>
        Измерительные возможности
      </Typography>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Тип параметра</TableCell>
              <TableCell align="right">Диапазон</TableCell>
              <TableCell align="right">Разрешение</TableCell>
              <TableCell align="right">Погрешность</TableCell>
              <TableCell>Сложная поверхность</TableCell>
              <TableCell>Вся поверхность</TableCell>
              <TableCell>Оснастка</TableCell>
              <TableCell>Примечания</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {capabilities.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center" sx={{ py: 3 }}>
                  Характеристики не заданы
                </TableCell>
              </TableRow>
            ) : (
              capabilities.map((capability) => (
                <TableRow key={capability.id}>
                  <TableCell>
                    {typeNames.get(capability.parameter_type_id) ?? "—"}
                  </TableCell>
                  <TableCell align="right">
                    {formatNumber(capability.min_value)} —{" "}
                    {formatNumber(capability.max_value)}
                  </TableCell>
                  <TableCell align="right">
                    {formatNumber(capability.resolution, 4)}
                  </TableCell>
                  <TableCell align="right">
                    {formatNumber(capability.measurement_error, 4)}
                  </TableCell>
                  <TableCell>
                    {formatBoolean(capability.suitable_for_complex_surface)}
                  </TableCell>
                  <TableCell>
                    {formatBoolean(capability.suitable_for_full_surface)}
                  </TableCell>
                  <TableCell>
                    {formatBoolean(capability.requires_fixture)}
                  </TableCell>
                  <TableCell>{capability.notes ?? "—"}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
