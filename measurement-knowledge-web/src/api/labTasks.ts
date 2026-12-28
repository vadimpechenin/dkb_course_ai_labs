import { api } from "./client";
import type {
  LabTask,
  LabTaskCreate,
  LabTaskUpdate,
  TaskRequirement,
  TaskRequirementCreate,
  TaskRequirementUpdate,
} from "../types/lab";

export interface LabTasksQuery {
  is_active?: boolean;
  difficulty?: string;
  part_id?: string;
  skip?: number;
  limit?: number;
}

export const getLabTasks = async (
  params: LabTasksQuery = {}
): Promise<LabTask[]> => {
  const response = await api.get<LabTask[]>("/lab-tasks", { params });
  return response.data;
};

export const getLabTask = async (taskId: string): Promise<LabTask> => {
  const response = await api.get<LabTask>(`/lab-tasks/${taskId}`);
  return response.data;
};

export const createLabTask = async (payload: LabTaskCreate): Promise<LabTask> => {
  const response = await api.post<LabTask>("/lab-tasks", payload);
  return response.data;
};

export const updateLabTask = async (
  taskId: string,
  payload: LabTaskUpdate
): Promise<LabTask> => {
  const response = await api.put<LabTask>(`/lab-tasks/${taskId}`, payload);
  return response.data;
};

export const deleteLabTask = async (taskId: string): Promise<void> => {
  await api.delete(`/lab-tasks/${taskId}`);
};

export const getTaskRequirements = async (
  taskId: string
): Promise<TaskRequirement[]> => {
  const response = await api.get<TaskRequirement[]>(
    `/lab-tasks/${taskId}/requirements`
  );
  return response.data;
};

export const createTaskRequirement = async (
  taskId: string,
  payload: TaskRequirementCreate
): Promise<TaskRequirement> => {
  const response = await api.post<TaskRequirement>(
    `/lab-tasks/${taskId}/requirements`,
    payload
  );
  return response.data;
};

export const updateTaskRequirement = async (
  requirementId: string,
  payload: TaskRequirementUpdate
): Promise<TaskRequirement> => {
  const response = await api.put<TaskRequirement>(
    `/task-requirements/${requirementId}`,
    payload
  );
  return response.data;
};

export const deleteTaskRequirement = async (
  requirementId: string
): Promise<void> => {
  await api.delete(`/task-requirements/${requirementId}`);
};
