import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";

import { getErrorMessage } from "../api/client";
import { getStudents } from "../api/users";
import ErrorMessage from "../components/common/ErrorMessage";
import Loading from "../components/common/Loading";
import PageTitle from "../components/common/PageTitle";
import SearchField from "../components/common/SearchField";
import type { User } from "../types/auth";
import { ROUTES } from "../utils/constants";
import { formatDateTime } from "../utils/formatters";

export default function StudentsPage() {
  const navigate = useNavigate();
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStudents(await getStudents({ limit: 500 }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return students;
    }
    return students.filter((student) =>
      [student.username, student.full_name].some((field) =>
        field.toLowerCase().includes(query)
      )
    );
  }, [students, search]);

  return (
    <>
      <PageTitle
        title="Студенты"
        subtitle="Список студентов учебного модуля и переход к их попыткам"
      />

      <Box sx={{ mb: 2 }}>
        <SearchField value={search} onChange={setSearch} placeholder="Логин или ФИО" />
      </Box>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} onRetry={reload} />
      ) : (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Логин</TableCell>
                <TableCell>ФИО</TableCell>
                <TableCell>Статус</TableCell>
                <TableCell>Создан</TableCell>
                <TableCell align="right">Действия</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                    Студенты не найдены
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((student) => (
                  <TableRow key={student.id} hover>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {student.username}
                      </Typography>
                    </TableCell>
                    <TableCell>{student.full_name}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        color={student.is_active ? "success" : "default"}
                        label={student.is_active ? "Активен" : "Заблокирован"}
                      />
                    </TableCell>
                    <TableCell>{formatDateTime(student.created_at)}</TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        onClick={() =>
                          navigate(`${ROUTES.labAttempts}?user_id=${student.id}`)
                        }
                      >
                        Попытки студента
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </>
  );
}
