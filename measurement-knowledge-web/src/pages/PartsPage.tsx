import { useMemo, useState } from "react";
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import ErrorMessage from "../components/common/ErrorMessage";
import Loading from "../components/common/Loading";
import PageTitle from "../components/common/PageTitle";
import Pagination from "../components/common/Pagination";
import SearchField from "../components/common/SearchField";
import PartDetails from "../components/parts/PartDetails";
import PartTable from "../components/parts/PartTable";
import { useKnowledgeBase } from "../hooks/useKnowledgeBase";
import { usePartParameters, useParts } from "../hooks/useParts";
import type { Part } from "../types/part";
import { PAGE_SIZE } from "../utils/constants";

export default function PartsPage() {
  const { parts, partTypes, loading, error, reload } = useParts();
  const { parameterTypes, units } = useKnowledgeBase();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(PAGE_SIZE);
  const [selectedPart, setSelectedPart] = useState<Part | null>(null);

  const { parameters, loading: parametersLoading } = usePartParameters(
    selectedPart?.id ?? null
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return parts;
    }
    return parts.filter((part) =>
      [part.code, part.name, part.material ?? "", part.description ?? ""].some(
        (field) => field.toLowerCase().includes(query)
      )
    );
  }, [parts, search]);

  const paged = useMemo(
    () => filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filtered, page, rowsPerPage]
  );

  return (
    <>
      <PageTitle
        title="Детали"
        subtitle="Каталог деталей, их геометрических характеристик и допусков"
      />

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{ mb: 2, alignItems: { sm: "center" } }}
      >
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(0);
          }}
          placeholder="Код, наименование или материал"
        />
      </Stack>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} onRetry={reload} />
      ) : (
        <Box>
          <PartTable
            parts={paged}
            partTypes={partTypes}
            onRowClick={setSelectedPart}
            selectedId={selectedPart?.id ?? null}
          />
          <Pagination
            count={filtered.length}
            page={page}
            rowsPerPage={rowsPerPage}
            onPageChange={setPage}
            onRowsPerPageChange={(value) => {
              setRowsPerPage(value);
              setPage(0);
            }}
          />
        </Box>
      )}

      <Dialog
        open={Boolean(selectedPart)}
        onClose={() => setSelectedPart(null)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle
          sx={{ display: "flex", alignItems: "center", pr: 1 }}
        >
          Карточка детали
          <Box sx={{ flexGrow: 1 }} />
          <IconButton
            aria-label="Закрыть"
            onClick={() => setSelectedPart(null)}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedPart && (
            <PartDetails
              part={selectedPart}
              partType={partTypes.find(
                (type) => type.id === selectedPart.part_type_id
              )}
              parameters={parameters}
              parameterTypes={parameterTypes}
              units={units}
              parametersLoading={parametersLoading}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
