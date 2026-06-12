import { useState } from "react";
import GrantsPage from "./pages/GrantsPage";
import GrantDetailPage from "./pages/GrantDetailPage";
import "./App.css";

function App() {
  const [selectedGrantId, setSelectedGrantId] = useState(null);

  function handleSelectGrant(grantId) {
    setSelectedGrantId(grantId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBackToGrants() {
    setSelectedGrantId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      {selectedGrantId ? (
        <GrantDetailPage
          grantId={selectedGrantId}
          onBack={handleBackToGrants}
        />
      ) : (
        <GrantsPage onSelectGrant={handleSelectGrant} />
      )}
    </>
  );
}

export default App;