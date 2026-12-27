import { NavLink } from "react-router-dom";
import Icon from "./Icon";

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      <NavLink to="/nouvelle">
        <Icon name="plus" />
        Nouvelle partie
      </NavLink>
      <NavLink to="/">
        <Icon name="history" />
        Historique
      </NavLink>
    </nav>
  );
}
