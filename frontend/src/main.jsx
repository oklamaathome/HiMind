import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

import AuthProvider
from "./context/AuthContext";

import SoundProvider
from "./context/SoundContext";

ReactDOM.createRoot(
  document.getElementById("root")
).render(

  <React.StrictMode>

    <AuthProvider>

      <SoundProvider>

        <App />

      </SoundProvider>

    </AuthProvider>

  </React.StrictMode>
);