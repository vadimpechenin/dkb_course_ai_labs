import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";

import type { TaskRequirement } from "../../types/lab";
import { describeContext } from "../../utils/lab";

interface RequirementsPanelProps {
  requirements: TaskRequirement[];
  canEdit: boolean;
  onCreate?: () => void;
  onEdit?: (requirement: TaskRequirement) => void;
  onDelete?: (requirement: TaskRequirement) => void;
}

export default function RequirementsPanel({
  requirements,
  canEdit,
  onCreate,
  onEdit,
  onDelete,
}: RequirementsPanelProps) {
  const sorted = [...requirements].sort(
    (a, b) => a.requirement_order - b.requirement_order
  );

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          mb: 1.5,
        }}
      >
        <Typography variant="h6">
          Требования к выполнению ({sorted.length})
        </Typography>
        {canEdit && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<AddIcon />}
            onClick={onCreate}
          >
            Добавить требование
          </Button>
        )}
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell width={60}>№</TableCell>
              <TableCell>Контролируемый параметр</TableCell>
              <TableCell>Тип</TableCell>
              <TableCell>Обязательное</TableCell>
              <TableCell>Условия измерения</TableCell>
              {canEdit && <TableCell align="right">Действия</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {sorted.length === 0 ? (
              <TableRow>
                <TableCell colSpan={canEdit ? 6 : 5} align="center" sx={{ py: 3 }}>
                  Требования не заданы
                </TableCell>
              </TableRow>
            ) : (
              sorted.map((requirement) => {
                const conditions = describeContext(requirement.additional_condition);
                return (
                  <TableRow key={requirement.id}>
                    <TableCell>{requirement.requirement_order}</TableCell>
                    <TableCell>
                      {requirement.parameter_name ?? requirement.part_parameter_id}
                    </TableCell>
                    <TableCell>
                      {requirement.parameter_type_code ? (
                        <Chip
                          size="small"
                          variant="outlined"
                          label={requirement.parameter_type_code}
                        />
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        color={requirement.required ? "warning" : "default"}
                        label={requirement.required ? "Обязательное" : "Необязательное"}
                      />
                    </TableCell>
                    <TableCell>
                      {conditions.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          —
                        </Typography>
                      ) : (
                        <Stack spacing={0.25}>
                          {conditions.map((condition) => (
                            <Typography key={condition} variant="caption">
                              {condition}
                            </Typography>
                          ))}
                        </Stack>
                      )}
                    </TableCell>
                    {canEdit && (
                      <TableCell align="right">
                        <Tooltip title="Редактировать">
                          <IconButton
                            size="small"
                            onClick={() => onEdit?.(requirement)}
                          >
                            <EditOutlinedIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Удалить">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => onDelete?.(requirement)}
                          >
                            <DeleteOutlineIcon />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
