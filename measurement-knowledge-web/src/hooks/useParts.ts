import { useCallback, useEffect, useState } from "react";

import { getErrorMessage } from "../api/client";
import { getPartParameters, getParts, getPartTypes } from "../api/parts";
import type { Part, PartParameter, PartType } from "../types/part";

export const useParts = () => {
  const [parts, setParts] = useState<Part[]>([]);
  const [partTypes, setPartTypes] = useState<PartType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [partsData, typesData] = await Promise.all([
        getParts({ limit: 500 }),
        getPartTypes(),
      ]);
      setParts(partsData);
      setPartTypes(typesData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { parts, partTypes, loading, error, reload };
};

export const usePartParameters = (partId: string | null) => {
  const [parameters, setParameters] = useState<PartParameter[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!partId) {
      setParameters([]);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    getPartParameters(partId)
      .then((data) => {
        if (!cancelled) {
          setParameters(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setParameters([]);
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [partId]);

  return { parameters, loading, error };
};
