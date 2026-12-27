import { useMemo } from "react";
import {
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import type { DataSource } from "../../types/dataSource";
import { SOURCE_TYPE_LABELS } from "../../utils/constants";

interface DataSourceListProps {
  dataSources: DataSource[];
}

export default function DataSourceList({ dataSources }: DataSourceListProps) {
  const sorted = useMemo(
    () => [...dataSources].sort((a, b) => a.title.localeCompare(b.title)),
    [dataSources]
  );

  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Название</TableCell>
            <TableCell>Тип источника</TableCell>
            <TableCell>Автор</TableCell>
            <TableCell align="right">Год</TableCell>
            <TableCell>Страница</TableCell>
            <TableCell>Ссылка</TableCell>
            <TableCell>Примечания</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sorted.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                Источники данных не найдены
              </TableCell>
            </TableRow>
          ) : (
            sorted.map((source) => (
              <TableRow key={source.id}>
                <TableCell>{source.title}</TableCell>
                <TableCell>
                  {source.source_type
                    ? (SOURCE_TYPE_LABELS[source.source_type] ??
                      source.source_type)
                    : "—"}
                </TableCell>
                <TableCell>{source.author ?? "—"}</TableCell>
                <TableCell align="right">{source.year ?? "—"}</TableCell>
                <TableCell>{source.page_reference ?? "—"}</TableCell>
                <TableCell>
                  {source.url ? (
                    <Link
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Открыть
                    </Link>
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell>{source.notes ?? "—"}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
