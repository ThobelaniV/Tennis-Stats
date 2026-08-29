import { useEffect, useState } from "react";

import type { Player } from "../../types";

import {
  getPlayerTrainingFocus,
  createTrainingFocus,
  updateTrainingFocus,
  deleteTrainingFocus,
  type TrainingFocusItem,
} from "../../services/trainingFocusService";


type TrainingFocusProps = {
  player: Player | undefined;
};


const TrainingFocus = ({
  player,
}: TrainingFocusProps) => {

  const [items, setItems] =
    useState<TrainingFocusItem[]>([]);

  const [newFocus, setNewFocus] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");


  /*
   * Load training focus items from AWS
   * whenever the selected player changes.
   */
  useEffect(() => {

    if (!player) {
      setItems([]);
      return;
    }


    const loadTrainingFocus =
      async () => {

        try {

          setLoading(true);
          setError("");


          const data =
            await getPlayerTrainingFocus(
              Number(player.id)
            );


          setItems(data);

        } catch (error) {

          console.error(
            "Failed to load training focus:",
            error
          );


          setError(
            "Could not load training focus."
          );

        } finally {

          setLoading(false);

        }

      };


    loadTrainingFocus();

  }, [player]);


  /*
   * Add a new training focus item.
   */
  const handleAdd =
    async () => {

      if (!player) {
        return;
      }


      const title =
        newFocus.trim();


      if (!title) {
        return;
      }


      try {

        setSaving(true);
        setError("");


        const created =
          await createTrainingFocus({
            player_id:
              Number(player.id),

            title,

            description:
              null,

            completed:
              false,
          });


        setItems(
          current => [
            ...current,
            created,
          ]
        );


        setNewFocus("");

      } catch (error) {

        console.error(
          "Failed to create training focus:",
          error
        );


        setError(
          "Could not add training focus."
        );

      } finally {

        setSaving(false);

      }

    };


  /*
   * Toggle completed / not completed.
   */
  const handleToggle =
    async (
      item: TrainingFocusItem
    ) => {

      try {

        setError("");


        const updated =
          await updateTrainingFocus(
            item.id,
            {
              completed:
                !item.completed,
            }
          );


        setItems(
          current =>
            current.map(
              focus =>
                focus.id ===
                updated.id
                  ? updated
                  : focus
            )
        );

      } catch (error) {

        console.error(
          "Failed to update training focus:",
          error
        );


        setError(
          "Could not update training focus."
        );

      }

    };


  /*
   * Delete a training focus item.
   */
  const handleDelete =
    async (
      focusId: number
    ) => {

      try {

        setError("");


        await deleteTrainingFocus(
          focusId
        );


        setItems(
          current =>
            current.filter(
              item =>
                item.id !==
                focusId
            )
        );

      } catch (error) {

        console.error(
          "Failed to delete training focus:",
          error
        );


        setError(
          "Could not delete training focus."
        );

      }

    };


  return (

    <section className="analytics-card training-focus">

      <h2>
        Training Focus
      </h2>


      {!player ? (

        <p className="empty-state">
          Select a player to see their training focus.
        </p>

      ) : (

        <>

          <div
            style={{
              display: "flex",
              gap: "8px",
              marginBottom: "16px",
            }}
          >

            <input
              type="text"

              value={
                newFocus
              }

              onChange={
                event =>
                  setNewFocus(
                    event.target.value
                  )
              }

              onKeyDown={
                event => {

                  if (
                    event.key ===
                    "Enter"
                  ) {

                    handleAdd();

                  }

                }
              }

              placeholder="Add training focus..."

              disabled={
                saving
              }

              style={{
                flex: 1,
              }}
            />


            <button
              type="button"

              className="btn-primary"

              onClick={
                handleAdd
              }

              disabled={
                saving ||
                !newFocus.trim()
              }
            >

              {saving
                ? "Adding..."
                : "Add"}

            </button>

          </div>


          {error && (

            <p className="empty-state">
              {error}
            </p>

          )}


          {loading ? (

            <p className="empty-state">
              Loading training focus...
            </p>

          ) : items.length === 0 ? (

            <p className="empty-state">
              No training focus added yet.
            </p>

          ) : (

            <div className="training-list">

              {items.map(
                item => (

                  <div
                    className="training-item"

                    key={
                      item.id
                    }

                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >

                    <input
                      type="checkbox"

                      checked={
                        item.completed
                      }

                      onChange={() =>
                        handleToggle(
                          item
                        )
                      }
                    />


                    <div
                      style={{
                        flex: 1,
                      }}
                    >

                      <p
                        style={{
                          margin: 0,

                          textDecoration:
                            item.completed
                              ? "line-through"
                              : "none",
                        }}
                      >
                        {item.title}
                      </p>


                      {item.description && (

                        <small>
                          {
                            item.description
                          }
                        </small>

                      )}

                    </div>


                    <button
                      type="button"

                      className="btn-ghost"

                      onClick={() =>
                        handleDelete(
                          item.id
                        )
                      }
                    >
                      Delete
                    </button>

                  </div>

                )
              )}

            </div>

          )}

        </>

      )}

    </section>

  );

};


export default TrainingFocus;