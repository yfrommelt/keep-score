import { Link } from "react-router-dom";

export default function MissingGame() {
  return (
    <main className="empty">
      <p>Cette partie n'existe pas ou a été supprimée.</p>
      <Link className="primary" to="/" replace>
        Voir l'historique
      </Link>
    </main>
  );
}
