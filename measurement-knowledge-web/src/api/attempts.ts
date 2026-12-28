import { api } from "./client";
import type {
  AttemptAnswer,
  AttemptAnswerCreate,
  AttemptAnswerUpdate,
  AttemptRecommendation,
  StudentAttempt,
  StudentAttemptComplete,
  StudentAttemptReview,
} from "../types/lab";

export interface AttemptsQuery {
  task_id?: string;
  status?: string;
  user_id?: string;
  skip?: number;
  limit?: number;
}

export const createAttempt = async (taskId: string): Promise<StudentAttempt> => {
  const response = await api.post<StudentAttempt>("/student-attempts", {
    task_id: taskId,
  });
  return response.data;
};

export const getAttempts = async (
  params: AttemptsQuery = {}
): Promise<StudentAttempt[]> => {
  const response = await api.get<StudentAttempt[]>("/student-attempts", {
    params,
  });
  return response.data;
};

export const getAttempt = async (attemptId: string): Promise<StudentAttempt> => {
  const response = await api.get<StudentAttempt>(
    `/student-attempts/${attemptId}`
  );
  return response.data;
};

export const completeAttempt = async (
  attemptId: string,
  payload: StudentAttemptComplete = {}
): Promise<StudentAttempt> => {
  const response = await api.post<StudentAttempt>(
    `/student-attempts/${attemptId}/complete`,
    payload
  );
  return response.data;
};

export const reviewAttempt = async (
  attemptId: string,
  payload: StudentAttemptReview
): Promise<StudentAttempt> => {
  const response = await api.put<StudentAttempt>(
    `/student-attempts/${attemptId}/review`,
    payload
  );
  return response.data;
};

export const getAttemptRecommendations = async (
  attemptId: string,
  partParameterId?: string
): Promise<AttemptRecommendation[]> => {
  const response = await api.get<AttemptRecommendation[]>(
    `/student-attempts/${attemptId}/recommendations`,
    { params: partParameterId ? { part_parameter_id: partParameterId } : {} }
  );
  return response.data;
};

export const generateAttemptRecommendations = async (
  attemptId: string,
  partParameterIds?: string[]
): Promise<AttemptRecommendation[]> => {
  const response = await api.post<AttemptRecommendation[]>(
    `/student-attempts/${attemptId}/recommendations`,
    partParameterIds ? { part_parameter_ids: partParameterIds } : {}
  );
  return response.data;
};

export const getAttemptAnswers = async (
  attemptId: string
): Promise<AttemptAnswer[]> => {
  const response = await api.get<AttemptAnswer[]>(
    `/student-attempts/${attemptId}/answers`
  );
  return response.data;
};

export const createAttemptAnswer = async (
  attemptId: string,
  payload: AttemptAnswerCreate
): Promise<AttemptAnswer> => {
  const response = await api.post<AttemptAnswer>(
    `/student-attempts/${attemptId}/answers`,
    payload
  );
  return response.data;
};

export const updateAttemptAnswer = async (
  answerId: string,
  payload: AttemptAnswerUpdate
): Promise<AttemptAnswer> => {
  const response = await api.put<AttemptAnswer>(
    `/attempt-answers/${answerId}`,
    payload
  );
  return response.data;
};
