import { Outlet } from "react-router-dom";
import Navbar from "../Navbar";
import "./Layout.css";

export default function Layout() {
  return (
    <div className="app-shell">
      <Navbar />

      <main className="app-page layout-page">
        <div className="app-container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
