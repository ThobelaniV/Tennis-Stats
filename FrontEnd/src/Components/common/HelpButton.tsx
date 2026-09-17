import { useState, type ReactNode } from "react";
import "./HelpButton.css";

type HelpButtonProps = {
  // Names the thing being explained -- used for the accessible label.
  title: string;
  children: ReactNode;
};

// A small circular help-icon toggle that reveals an explanatory panel. Drop
// it next to a card heading inside a `.help-head` wrapper so the panel drops
// to a new line below the title, or float it on its own (see PageHelp) --
// same look either way, matching the dashboard's own help button. The icon
// itself is FrontEnd/public/help.png, painted with currentColor via a mask
// (see .app-icon-help in theme.css) so it recolours on hover/open exactly
// like the app's other PNG icons.
export function HelpButton({ title, children }: HelpButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="help-toggle"
        aria-expanded={open}
        aria-label={
          open ? `Hide explanation of ${title}` : `What is ${title}?`
        }
        onClick={() => setOpen((value) => !value)}
      >
        <span className="app-icon app-icon-help" style={{ width: 18, height: 18 }} aria-hidden="true" />
      </button>

      {open && (
        <div className="help-panel" role="note">
          {children}
        </div>
      )}
    </>
  );
}

export default HelpButton;
