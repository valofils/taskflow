import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import Navbar from "../components/Navbar.jsx";

export default function Dashboard() {
  const { token } = useAuth();
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newBoardName, setNewBoardName] = useState("");

  useEffect(() => {
    api
      .listBoards(token)
      .then(({ boards }) => setBoards(boards))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleCreateBoard(e) {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    try {
      const { board } = await api.createBoard(token, newBoardName.trim());
      setBoards((prev) => [...prev, board]);
      setNewBoardName("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteBoard(id) {
    if (!confirm("Supprimer ce tableau et toutes ses tâches ?")) return;
    try {
      await api.deleteBoard(token, id);
      setBoards((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="dashboard">
        <div className="dashboard-header">
          <h1>Mes tableaux</h1>
          <form className="new-board-form" onSubmit={handleCreateBoard}>
            <input
              type="text"
              placeholder="Nom du nouveau tableau"
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-small">
              + Créer
            </button>
          </form>
        </div>

        {error && <p className="auth-error">{error}</p>}

        {loading ? (
          <p className="page-loading">Chargement…</p>
        ) : boards.length === 0 ? (
          <p className="empty-state">Aucun tableau pour l'instant — crée le premier ci-dessus.</p>
        ) : (
          <div className="boards-grid">
            {boards.map((board) => (
              <div key={board.id} className="board-tile">
                <Link to={`/boards/${board.id}`} className="board-tile-link">
                  <h2>{board.name}</h2>
                  <p>Ouvrir le tableau →</p>
                </Link>
                <button
                  type="button"
                  className="board-tile-delete"
                  aria-label="Supprimer le tableau"
                  onClick={() => handleDeleteBoard(board.id)}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
