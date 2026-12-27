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

import type { MeasurementMethod } from "../../types/method";
import { CONTACT_TYPE_LABELS } from "../../utils/constants";

interface MethodListProps {
  methods: MeasurementMethod[];
}

export default function MethodList({ methods }: MethodListProps) {
  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Код</TableCell>
            <TableCell>Наименование</TableCell>
            <TableCell>Тип контакта</TableCell>
            <TableCell>Описание</TableCell>
            <TableCell>Статус</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {methods.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                Методы измерения не найдены
              </TableCell>
            </TableRow>
          ) : (
            methods.map((method) => (
              <TableRow key={method.id}>
                <TableCell>
                  <Chip label={method.code} size="small" variant="outlined" />
                </TableCell>
                <TableCell>{method.name}</TableCell>
                <TableCell>
                  {method.contact_type
                    ? (CONTACT_TYPE_LABELS[method.contact_type] ??
                      method.contact_type)
                    : "—"}
                </TableCell>
                <TableCell>{method.description ?? "—"}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    color={method.is_active ? "success" : "default"}
                    label={method.is_active ? "Активен" : "Отключён"}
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
