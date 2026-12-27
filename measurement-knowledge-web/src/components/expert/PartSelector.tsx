import { useMemo } from "react";
import { Autocomplete, Box, TextField, Typography } from "@mui/material";

import type { Part, PartType } from "../../types/part";

interface PartSelectorProps {
  parts: Part[];
  partTypes: PartType[];
  value: string | null;
  onChange: (partId: string | null) => void;
  disabled?: boolean;
}

export default function PartSelector({
  parts,
  partTypes,
  value,
  onChange,
  disabled = false,
}: PartSelectorProps) {
  const typeNames = useMemo(
    () => new Map(partTypes.map((type) => [type.id, type.name])),
    [partTypes]
  );
  const selected = useMemo(
    () => parts.find((part) => part.id === value) ?? null,
    [parts, value]
  );

  return (
    <Box>
      <Typography variant="subtitle2" gutterBottom>
        Деталь
      </Typography>
      <Autocomplete
        options={parts}
        value={selected}
        disabled={disabled}
        onChange={(_, part) => onChange(part?.id ?? null)}
        getOptionLabel={(part) => `${part.code} — ${part.name}`}
        isOptionEqualToValue={(option, current) => option.id === current.id}
        renderOption={(props, part) => (
          <li {...props} key={part.id}>
            <Box>
              <Typography variant="body2">
                {part.code} — {part.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {typeNames.get(part.part_type_id) ?? "Тип не указан"}
                {part.material ? ` · ${part.material}` : ""}
              </Typography>
            </Box>
          </li>
        )}
        renderInput={(params) => (
          <TextField
            {...params}
            size="small"
            placeholder="Начните вводить код или наименование"
          />
        )}
      />
    </Box>
  );
}
