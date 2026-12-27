import { useCallback, useEffect, useState } from "react";

import { getErrorMessage } from "../api/client";
import { getDataSources } from "../api/dataSources";
import { getMethods } from "../api/methods";
import { getParameterTypes } from "../api/parameters";
import { getRules } from "../api/rules";
import { getUnits } from "../api/units";
import type { DataSource } from "../types/dataSource";
import type { MeasurementMethod } from "../types/method";
import type { ParameterType, Unit } from "../types/parameter";
import type { KnowledgeRuleDetail } from "../types/rule";

export const useKnowledgeBase = () => {
  const [rules, setRules] = useState<KnowledgeRuleDetail[]>([]);
  const [methods, setMethods] = useState<MeasurementMethod[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [parameterTypes, setParameterTypes] = useState<ParameterType[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [rulesData, methodsData, sourcesData, typesData, unitsData] =
        await Promise.all([
          getRules(),
          getMethods(),
          getDataSources(),
          getParameterTypes(),
          getUnits(),
        ]);
      setRules(rulesData);
      setMethods(methodsData);
      setDataSources(sourcesData);
      setParameterTypes(typesData);
      setUnits(unitsData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    rules,
    methods,
    dataSources,
    parameterTypes,
    units,
    loading,
    error,
    reload,
  };
};
