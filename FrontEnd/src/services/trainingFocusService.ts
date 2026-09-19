import {
  authFetch,
  parseApiResponse,
} from "./api";


export interface TrainingFocusItem {
  id: number;
  player_id: number;
  match_id: number | null;
  title: string;
  description: string | null;
  completed: boolean;
  created_at: string;
}


export interface CreateTrainingFocusData {
  player_id: number;
  match_id?: number | null;
  title: string;
  description?: string | null;
  completed?: boolean;
}


export interface UpdateTrainingFocusData {
  title?: string;
  description?: string | null;
  completed?: boolean;
}


export async function getPlayerTrainingFocus(
  playerId: number
): Promise<TrainingFocusItem[]> {

  const response = await authFetch(
    `/players/${playerId}/training-focus`
  );

  return parseApiResponse<TrainingFocusItem[]>(
    response
  );
}


export async function createTrainingFocus(
  data: CreateTrainingFocusData
): Promise<TrainingFocusItem> {

  const response = await authFetch(
    "/training-focus",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  return parseApiResponse<TrainingFocusItem>(
    response
  );
}


export async function updateTrainingFocus(
  focusId: number,
  data: UpdateTrainingFocusData
): Promise<TrainingFocusItem> {

  const response = await authFetch(
    `/training-focus/${focusId}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );

  return parseApiResponse<TrainingFocusItem>(
    response
  );
}


export async function deleteTrainingFocus(
  focusId: number
): Promise<void> {

  const response = await authFetch(
    `/training-focus/${focusId}`,
    {
      method: "DELETE",
    }
  );

  await parseApiResponse<{
    message: string;
  }>(response);
}

export async function getTrainingFocus(): Promise<TrainingFocusItem[]> {
  return parseApiResponse<TrainingFocusItem[]>(await authFetch('/training-focus'));
}
