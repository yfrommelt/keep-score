import type { MouseEvent, ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import Icon from "./Icon";

type TopBarProps = { title: string; backTo?: string; children?: ReactNode };

export default function TopBar({ title, backTo, children }: TopBarProps) {
  const navigate = useNavigate();

  // Pops the history so that the system back button does not loop between pages
  function handleBack(event: MouseEvent) {
    if (window.history.state?.idx > 0) {
      event.preventDefault();
      navigate(-1);
    }
  }

  return (
    <header className="top-bar">
      {backTo && (
        <Link
          className="icon-button"
          to={backTo}
          onClick={handleBack}
          aria-label="Retour"
        >
          <Icon name="back" />
        </Link>
      )}
      <h1>{title}</h1>
      {children}
    </header>
  );
}
