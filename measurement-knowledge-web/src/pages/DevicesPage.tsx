import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import { getErrorMessage } from "../api/client";
import { getDevice } from "../api/devices";
import { getMethods } from "../api/methods";
import { getParameterTypes } from "../api/parameters";
import ErrorMessage from "../components/common/ErrorMessage";
import Loading from "../components/common/Loading";
import PageTitle from "../components/common/PageTitle";
import Pagination from "../components/common/Pagination";
import SearchField from "../components/common/SearchField";
import DeviceDetails from "../components/devices/DeviceDetails";
import DeviceTable from "../components/devices/DeviceTable";
import { useDevices } from "../hooks/useDevices";
import type { DeviceDetail, MeasuringDevice } from "../types/device";
import type { MeasurementMethod } from "../types/method";
import type { ParameterType } from "../types/parameter";
import { PAGE_SIZE } from "../utils/constants";

export default function DevicesPage() {
  const [categoryId, setCategoryId] = useState("");
  const [methodId, setMethodId] = useState("");
  const { devices, categories, loading, error, reload } = useDevices({
    category_id: categoryId || undefined,
    method_id: methodId || undefined,
  });

  const [methods, setMethods] = useState<MeasurementMethod[]>([]);
  const [parameterTypes, setParameterTypes] = useState<ParameterType[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(PAGE_SIZE);

  const [selectedDevice, setSelectedDevice] = useState<DeviceDetail | null>(
    null
  );
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([getMethods(), getParameterTypes()])
      .then(([methodsData, typesData]) => {
        setMethods(methodsData);
        setParameterTypes(typesData);
      })
      .catch(() => {
        setMethods([]);
        setParameterTypes([]);
      });
  }, []);

  const openDevice = (device: MeasuringDevice) => {
    setDetailsLoading(true);
    setDetailsError(null);
    setSelectedDevice(null);
    getDevice(device.id)
      .then(setSelectedDevice)
      .catch((err: unknown) => setDetailsError(getErrorMessage(err)))
      .finally(() => setDetailsLoading(false));
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return devices;
    }
    return devices.filter((device) =>
      [
        device.code,
        device.name,
        device.manufacturer ?? "",
        device.model ?? "",
        device.description ?? "",
      ].some((field) => field.toLowerCase().includes(query))
    );
  }, [devices, search]);

  const paged = useMemo(
    () => filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filtered, page, rowsPerPage]
  );

  return (
    <>
      <PageTitle
        title="Средства измерений"
        subtitle="Каталог приборов, методов, диапазонов и метрологических характеристик"
      />

      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={2}
        sx={{ mb: 2 }}
      >
        <SearchField
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(0);
          }}
          placeholder="Код, наименование или производитель"
        />
        <TextField
          select
          size="small"
          label="Категория"
          value={categoryId}
          onChange={(event) => {
            setCategoryId(event.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 220 }}
        >
          <MenuItem value="">Все категории</MenuItem>
          {categories.map((category) => (
            <MenuItem key={category.id} value={category.id}>
              {category.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          label="Метод измерения"
          value={methodId}
          onChange={(event) => {
            setMethodId(event.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 220 }}
        >
          <MenuItem value="">Все методы</MenuItem>
          {methods.map((method) => (
            <MenuItem key={method.id} value={method.id}>
              {method.name}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} onRetry={reload} />
      ) : (
        <Box>
          <DeviceTable
            devices={paged}
            categories={categories}
            methods={methods}
            onRowClick={openDevice}
            selectedId={selectedDevice?.id ?? null}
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
        open={detailsLoading || Boolean(selectedDevice) || Boolean(detailsError)}
        onClose={() => {
          setSelectedDevice(null);
          setDetailsError(null);
        }}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", pr: 1 }}>
          Карточка средства измерения
          <Box sx={{ flexGrow: 1 }} />
          <IconButton
            aria-label="Закрыть"
            onClick={() => {
              setSelectedDevice(null);
              setDetailsError(null);
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {detailsLoading && <Loading message="Загрузка карточки прибора..." />}
          {detailsError && (
            <ErrorMessage title="Не удалось загрузить прибор" message={detailsError} />
          )}
          {selectedDevice && (
            <DeviceDetails
              device={selectedDevice}
              category={categories.find(
                (category) => category.id === selectedDevice.category_id
              )}
              method={methods.find(
                (method) => method.id === selectedDevice.method_id
              )}
              parameterTypes={parameterTypes}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
