import { useCallback, useState } from "react";

import { getErrorMessage } from "../api/client";
import { getRecommendations } from "../api/recommendations";
import type {
  ExpertRecommendRequest,
  ExpertRecommendResponse,
} from "../types/recommendation";

export const useRecommendations = () => {
  const [result, setResult] = useState<ExpertRecommendResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recommend = useCallback(async (request: ExpertRecommendRequest) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getRecommendations(request);
      setResult(response);
      return response;
    } catch (err) {
      setResult(null);
      setError(getErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, loading, error, recommend, reset };
};
