import { Box, Chip, Divider, Typography } from "@mui/material";

import type { Part, PartParameter, PartType } from "../../types/part";
import type { ParameterType, Unit } from "../../types/parameter";
import { formatDimension, formatNumber } from "../../utils/formatters";
import PartParametersTable from "./PartParametersTable";

interface PartDetailsProps {
  part: Part;
  partType?: PartType;
  parameters?: PartParameter[];
  parameterTypes?: ParameterType[];
  units?: Unit[];
  parametersLoading?: boolean;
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

export default function PartDetails({
  part,
  partType,
  parameters = [],
  parameterTypes = [],
  units = [],
  parametersLoading = false,
}: PartDetailsProps) {
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
        <Typography variant="h6">{part.name}</Typography>
        <Chip label={part.code} size="small" color="primary" variant="outlined" />
        {!part.is_active && <Chip label="Неактивна" size="small" color="default" />}
      </Box>
      {part.description && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {part.description}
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
        <InfoRow label="Тип детали" value={partType?.name ?? "—"} />
        <InfoRow label="Материал" value={part.material ?? "—"} />
        <InfoRow label="Длина" value={formatDimension(part.length_mm)} />
        <InfoRow label="Ширина" value={formatDimension(part.width_mm)} />
        <InfoRow label="Высота" value={formatDimension(part.height_mm)} />
        <InfoRow label="Масса, кг" value={formatNumber(part.mass_kg)} />
        <InfoRow label="Геометрия" value={part.geometry_description ?? "—"} />
        <InfoRow label="Изображение" value={part.image_path ?? "—"} />
      </Box>

      {parametersLoading ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
          Загрузка параметров...
        </Typography>
      ) : (
        <PartParametersTable
          parameters={parameters}
          parameterTypes={parameterTypes}
          units={units}
        />
      )}
    </Box>
  );
}
