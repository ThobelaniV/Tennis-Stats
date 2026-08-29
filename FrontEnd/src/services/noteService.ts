import { API_URL } from "./api";


export interface CoachNote {
  id: number;
  player_id: number;
  match_id: number | null;
  note: string;
  category: string | null;
  created_at: string;
}


export interface CreateCoachNoteData {
  player_id: number;
  match_id?: number | null;
  note: string;
  category?: string | null;
}


export interface UpdateCoachNoteData {
  note?: string;
  category?: string | null;
}


export async function getPlayerNotes(
  playerId: number
): Promise<CoachNote[]> {

  const response = await fetch(
    `${API_URL}/players/${playerId}/notes`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch player notes");
  }

  return response.json();
}


export async function getMatchNotes(
  matchId: number
): Promise<CoachNote[]> {

  const response = await fetch(
    `${API_URL}/matches/${matchId}/notes`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch match notes");
  }

  return response.json();
}


export async function createNote(
  data: CreateCoachNoteData
): Promise<CoachNote> {

  const response = await fetch(
    `${API_URL}/notes`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(data),
    }
  );


  if (!response.ok) {

    const error = await response.text();

    console.error(
      "Failed to create note:",
      error
    );

    throw new Error("Failed to create note");
  }


  return response.json();
}


export async function updateNote(
  noteId: number,
  data: UpdateCoachNoteData
): Promise<CoachNote> {

  const response = await fetch(
    `${API_URL}/notes/${noteId}`,
    {
      method: "PUT",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(data),
    }
  );


  if (!response.ok) {

    const error = await response.text();

    console.error(
      "Failed to update note:",
      error
    );

    throw new Error("Failed to update note");
  }


  return response.json();
}


export async function deleteNote(
  noteId: number
): Promise<void> {

  const response = await fetch(
    `${API_URL}/notes/${noteId}`,
    {
      method: "DELETE",
    }
  );


  if (!response.ok) {
    throw new Error("Failed to delete note");
  }
}