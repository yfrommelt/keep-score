import { useState } from "react";
import { promptInstall, useInstallMethod } from "../install";
import Icon from "./Icon";
import Sheet from "./Sheet";

export default function InstallButton() {
  const method = useInstallMethod();
  const [helpOpen, setHelpOpen] = useState(false);

  if (!method) {
    return null;
  }
  return (
    <>
      <button
        className="secondary install"
        aria-label="Installer l'application"
        onClick={method === "prompt" ? promptInstall : () => setHelpOpen(true)}
      >
        <Icon name="install" />
        Installer
      </button>
      {helpOpen && (
        <Sheet
          title="Installer l'application"
          onClose={() => setHelpOpen(false)}
        >
          <ol className="install-steps">
            <li>
              Touchez le bouton Partager <Icon name="share" /> du navigateur.
            </li>
            <li>Choisissez « Sur l'écran d'accueil ».</li>
            <li>Touchez « Ajouter ».</li>
          </ol>
        </Sheet>
      )}
    </>
  );
}
