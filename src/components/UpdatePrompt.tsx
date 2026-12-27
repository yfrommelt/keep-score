import { useRegisterSW } from "virtual:pwa-register/react";

export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) {
    return null;
  }
  return (
    <div className="toast" role="status">
      <span>Nouvelle version disponible</span>
      <button onClick={() => setNeedRefresh(false)}>Plus tard</button>
      <button onClick={() => updateServiceWorker(true)}>Mettre à jour</button>
    </div>
  );
}
