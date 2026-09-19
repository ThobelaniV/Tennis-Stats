import {
  authFetch,
  parseApiResponse,
} from "./api";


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


export type UpdateCoachNoteData =
  CreateCoachNoteData;

export async function getNotes(): Promise<CoachNote[]> {
  return parseApiResponse<CoachNote[]>(await authFetch('/notes'));
}


export async function getPlayerNotes(
  playerId: number
): Promise<CoachNote[]> {

  const response = await authFetch(
    `/players/${playerId}/notes`
  );

  return parseApiResponse<CoachNote[]>(
    response
  );
}


export async function getMatchNotes(
  matchId: number
): Promise<CoachNote[]> {

  const response = await authFetch(
    `/matches/${matchId}/notes`
  );

  return parseApiResponse<CoachNote[]>(
    response
  );
}


export async function createNote(
  data: CreateCoachNoteData
): Promise<CoachNote> {

  const response = await authFetch(
    "/notes",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  return parseApiResponse<CoachNote>(
    response
  );
}


export async function updateNote(
  noteId: number,
  data: UpdateCoachNoteData
): Promise<CoachNote> {

  const response = await authFetch(
    `/notes/${noteId}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );

  return parseApiResponse<CoachNote>(
    response
  );
}


export async function deleteNote(
  noteId: number
): Promise<void> {

  const response = await authFetch(
    `/notes/${noteId}`,
    {
      method: "DELETE",
    }
  );

  await parseApiResponse<{
    message: string;
  }>(response);
}
