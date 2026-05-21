import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useParams,
} from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RedirectPage } from "./pages/RedirectPage";

const RESERVED = new Set(["404"]);

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="/:shortCode" element={<ShortCodeRoute />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

function ShortCodeRoute() {
  const { shortCode } = useParams();

  if (!shortCode || RESERVED.has(shortCode)) {
    return <Navigate to="/404" replace />;
  }

  return <RedirectPage />;
}
