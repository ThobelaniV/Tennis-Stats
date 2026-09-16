import { useState, type ReactNode } from "react";
import "./HelpButton.css";

type HelpButtonProps = {
  // Names the thing being explained -- used for the accessible label.
  title: string;
  children: ReactNode;
};

// A small "?" toggle that reveals an explanatory panel. Drop it next to a
// card heading inside a `.help-head` wrapper so the panel drops to a new
// line below the title.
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
        Help 🆘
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
