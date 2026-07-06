import { useState } from "react";

import "./App.css";
import { Home, type Page } from "./pages/Home";
import { RetirementCalculator } from "./pages/RetirementCalculator";
import { SalaryCalculator } from "./pages/SalaryCalculator";

function App() {
  const [page, setPage] = useState<Page>("home");

  if (page === "salary") return <SalaryCalculator onBack={() => setPage("home")} />;
  if (page === "retirement") return <RetirementCalculator onBack={() => setPage("home")} />;

  return <Home onNavigate={setPage} />;
}

export default App;
