import { Box, Chip, Divider, Typography } from "@mui/material";

import type { DeviceCategory, DeviceDetail } from "../../types/device";
import type { MeasurementMethod } from "../../types/method";
import type { ParameterType } from "../../types/parameter";
import {
  CONTACT_TYPE_LABELS,
  PRICE_CATEGORY_LABELS,
} from "../../utils/constants";
import { formatDimension } from "../../utils/formatters";
import DeviceCapabilities from "./DeviceCapabilities";

interface DeviceDetailsProps {
  device: DeviceDetail;
  category?: DeviceCategory;
  method?: MeasurementMethod;
  parameterTypes: ParameterType[];
}

interface InfoRowProps {
  label: string;
  value: string;
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2">{value}</Typography>
    </Box>
  );
}

export default function DeviceDetails({
  device,
  category,
  method,
  parameterTypes,
}: DeviceDetailsProps) {
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
        <Typography variant="h6">{device.name}</Typography>
        <Chip label={device.code} size="small" color="primary" variant="outlined" />
        {!device.is_active && <Chip label="Неактивен" size="small" />}
      </Box>
      {device.description && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {device.description}
        </Typography>
      )}
      <Divider sx={{ mb: 2 }} />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
          gap: 2,
        }}
      >
        <InfoRow label="Производитель" value={device.manufacturer ?? "—"} />
        <InfoRow label="Модель" value={device.model ?? "—"} />
        <InfoRow label="Категория" value={category?.name ?? "—"} />
        <InfoRow label="Метод измерения" value={method?.name ?? "—"} />
        <InfoRow
          label="Принцип измерения"
          value={device.measurement_principle ?? "—"}
        />
        <InfoRow
          label="Тип контакта"
          value={
            device.contact_type
              ? (CONTACT_TYPE_LABELS[device.contact_type] ?? device.contact_type)
              : "—"
          }
        />
        <InfoRow
          label="Диапазон размеров"
          value={`${formatDimension(device.min_size_mm)} — ${formatDimension(
            device.max_size_mm
          )}`}
        />
        <InfoRow
          label="Разрешение"
          value={formatDimension(device.resolution_mm)}
        />
        <InfoRow
          label="Погрешность"
          value={formatDimension(device.measurement_error_mm)}
        />
        <InfoRow
          label="Ценовая категория"
          value={
            device.price_category
              ? (PRICE_CATEGORY_LABELS[device.price_category] ??
                device.price_category)
              : "—"
          }
        />
      </Box>

      <DeviceCapabilities
        capabilities={device.capabilities}
        parameterTypes={parameterTypes}
      />
    </Box>
  );
}
