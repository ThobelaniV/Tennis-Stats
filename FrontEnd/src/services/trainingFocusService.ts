import { API_URL } from "./api";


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

  const response = await fetch(
    `${API_URL}/players/${playerId}/training-focus`
  );

  if (!response.ok) {
    throw new Error(
      "Failed to fetch training focus"
    );
  }

  return response.json();
}


export async function createTrainingFocus(
  data: CreateTrainingFocusData
): Promise<TrainingFocusItem> {

  const response = await fetch(
    `${API_URL}/training-focus`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(data),
    }
  );


  if (!response.ok) {

    const error =
      await response.text();

    console.error(
      "Failed to create training focus:",
      error
    );

    throw new Error(
      "Failed to create training focus"
    );
  }


  return response.json();
}


export async function updateTrainingFocus(
  focusId: number,
  data: UpdateTrainingFocusData
): Promise<TrainingFocusItem> {

  const response = await fetch(
    `${API_URL}/training-focus/${focusId}`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(data),
    }
  );


  if (!response.ok) {

    const error =
      await response.text();

    console.error(
      "Failed to update training focus:",
      error
    );

    throw new Error(
      "Failed to update training focus"
    );
  }


  return response.json();
}


export async function deleteTrainingFocus(
  focusId: number
): Promise<void> {

  const response = await fetch(
    `${API_URL}/training-focus/${focusId}`,
    {
      method: "DELETE",
    }
  );


  if (!response.ok) {

    const error =
      await response.text();

    console.error(
      "Failed to delete training focus:",
      error
    );

    throw new Error(
      "Failed to delete training focus"
    );
  }
}