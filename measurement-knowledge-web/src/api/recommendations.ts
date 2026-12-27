import { api } from "./client";
import type {
  ExpertRecommendRequest,
  ExpertRecommendResponse,
} from "../types/recommendation";

export const getRecommendations = async (
  request: ExpertRecommendRequest
): Promise<ExpertRecommendResponse> => {
  const response = await api.post<ExpertRecommendResponse>(
    "/expert/recommend",
    request
  );
  return response.data;
};
