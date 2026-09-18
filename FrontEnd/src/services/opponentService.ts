import {
  authFetch,
  parseApiResponse,
} from "./api";


export interface Opponent {
  id: number;
  name: string;
  handedness: string | null;
  notes: string | null;
}


/* =========================================================
   GET ALL OPPONENTS
   ========================================================= */

export async function getOpponents(): Promise<Opponent[]> {
  const response = await authFetch(
    "/opponents"
  );

  return parseApiResponse<Opponent[]>(
    response
  );
}
