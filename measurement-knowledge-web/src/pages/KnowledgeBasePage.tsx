import { useMemo, useState } from "react";
import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Tab,
  Tabs,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import ErrorMessage from "../components/common/ErrorMessage";
import Loading from "../components/common/Loading";
import PageTitle from "../components/common/PageTitle";
import SearchField from "../components/common/SearchField";
import DataSourceList from "../components/knowledge/DataSourceList";
import MethodList from "../components/knowledge/MethodList";
import RuleDetails from "../components/knowledge/RuleDetails";
import RuleTable from "../components/knowledge/RuleTable";
import { useDevices } from "../hooks/useDevices";
import { useKnowledgeBase } from "../hooks/useKnowledgeBase";
import type { KnowledgeRuleDetail } from "../types/rule";

export default function KnowledgeBasePage() {
  const {
    rules,
    methods,
    dataSources,
    parameterTypes,
    units,
    loading,
    error,
    reload,
  } = useKnowledgeBase();
  const { devices } = useDevices();
  const [tab, setTab] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedRule, setSelectedRule] = useState<KnowledgeRuleDetail | null>(
    null
  );

  const filteredRules = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return rules;
    }
    return rules.filter((rule) =>
      [rule.code, rule.name, rule.description ?? "", rule.rule_type ?? ""].some(
        (field) => field.toLowerCase().includes(query)
      )
    );
  }, [rules, search]);

  return (
    <>
      <PageTitle
        title="База знаний"
        subtitle="Правила экспертной системы, методы измерений и источники данных"
      />

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorMessage message={error} onRetry={reload} />
      ) : (
        <>
          <Tabs
            value={tab}
            onChange={(_, value: number) => setTab(value)}
            sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}
          >
            <Tab label={`Правила (${rules.length})`} />
            <Tab label={`Методы измерения (${methods.length})`} />
            <Tab label={`Источники данных (${dataSources.length})`} />
            <Tab label={`Типы параметров (${parameterTypes.length})`} />
            <Tab label={`Единицы измерения (${units.length})`} />
          </Tabs>

          {tab === 0 && (
            <>
              <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                <SearchField
                  value={search}
                  onChange={setSearch}
                  placeholder="Код, наименование или тип правила"
                />
              </Stack>
              <RuleTable
                rules={filteredRules}
                onRowClick={setSelectedRule}
                selectedId={selectedRule?.id ?? null}
              />
            </>
          )}

          {tab === 1 && <MethodList methods={methods} />}

          {tab === 2 && <DataSourceList dataSources={dataSources} />}

          {tab === 3 && (
            <Box component="ul" sx={{ pl: 2, m: 0 }}>
              {parameterTypes.map((type) => (
                <Box component="li" key={type.id} sx={{ mb: 1 }}>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={type.code}
                    sx={{ mr: 1 }}
                  />
                  <strong>{type.name}</strong>
                  {" — группа: "}
                  {type.parameter_group}
                  {type.description ? ` · ${type.description}` : ""}
                </Box>
              ))}
            </Box>
          )}

          {tab === 4 && (
            <Box component="ul" sx={{ pl: 2, m: 0 }}>
              {units.map((unit) => (
                <Box component="li" key={unit.id} sx={{ mb: 1 }}>
                  <Chip
                    size="small"
                    variant="outlined"
                    label={unit.code}
                    sx={{ mr: 1 }}
                  />
                  <strong>{unit.name}</strong>
                  {` — обозначение: ${unit.symbol}`}
                </Box>
              ))}
            </Box>
          )}
        </>
      )}

      <Dialog
        open={Boolean(selectedRule)}
        onClose={() => setSelectedRule(null)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle sx={{ display: "flex", alignItems: "center", pr: 1 }}>
          Правило экспертной системы
          <Box sx={{ flexGrow: 1 }} />
          <IconButton
            aria-label="Закрыть"
            onClick={() => setSelectedRule(null)}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedRule && (
            <RuleDetails
              rule={selectedRule}
              devices={devices}
              dataSources={dataSources}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
