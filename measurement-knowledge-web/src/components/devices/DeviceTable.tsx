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

import type { DeviceCategory, MeasuringDevice } from "../../types/device";
import type { MeasurementMethod } from "../../types/method";
import {
  CONTACT_TYPE_LABELS,
  PRICE_CATEGORY_LABELS,
} from "../../utils/constants";
import { formatDimension } from "../../utils/formatters";

interface DeviceTableProps {
  devices: MeasuringDevice[];
  categories: DeviceCategory[];
  methods: MeasurementMethod[];
  onRowClick?: (device: MeasuringDevice) => void;
  selectedId?: string | null;
}

export default function DeviceTable({
  devices,
  categories,
  methods,
  onRowClick,
  selectedId,
}: DeviceTableProps) {
  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories]
  );
  const methodNames = useMemo(
    () => new Map(methods.map((method) => [method.id, method.name])),
    [methods]
  );

  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Код</TableCell>
            <TableCell>Наименование</TableCell>
            <TableCell>Производитель</TableCell>
            <TableCell>Категория</TableCell>
            <TableCell>Метод</TableCell>
            <TableCell>Тип контакта</TableCell>
            <TableCell align="right">Диапазон</TableCell>
            <TableCell align="right">Погрешность</TableCell>
            <TableCell>Цена</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {devices.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} align="center" sx={{ py: 3 }}>
                Средства измерений не найдены
              </TableCell>
            </TableRow>
          ) : (
            devices.map((device) => (
              <TableRow
                key={device.id}
                hover={Boolean(onRowClick)}
                selected={selectedId === device.id}
                onClick={() => onRowClick?.(device)}
                sx={{ cursor: onRowClick ? "pointer" : "default" }}
              >
                <TableCell>
                  <Chip label={device.code} size="small" variant="outlined" />
                </TableCell>
                <TableCell>{device.name}</TableCell>
                <TableCell>{device.manufacturer ?? "—"}</TableCell>
                <TableCell>
                  {categoryNames.get(device.category_id) ?? "—"}
                </TableCell>
                <TableCell>{methodNames.get(device.method_id) ?? "—"}</TableCell>
                <TableCell>
                  {device.contact_type
                    ? (CONTACT_TYPE_LABELS[device.contact_type] ??
                      device.contact_type)
                    : "—"}
                </TableCell>
                <TableCell align="right">
                  {formatDimension(device.min_size_mm)} —{" "}
                  {formatDimension(device.max_size_mm)}
                </TableCell>
                <TableCell align="right">
                  {formatDimension(device.measurement_error_mm)}
                </TableCell>
                <TableCell>
                  {device.price_category
                    ? (PRICE_CATEGORY_LABELS[device.price_category] ??
                      device.price_category)
                    : "—"}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
