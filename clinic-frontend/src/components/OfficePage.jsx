import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import axios from "axios";
import { searchOffices, deleteOffice } from "../services/officeService";
import { readError } from "../api/clinicApi";

function OfficePage() {
  const location = useLocation();
  const [offices, setOffices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(location.state?.message ?? "");  // from the form page
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") ?? "";

  function handleSearchChange(e) {
    const text = e.target.value;
    setSearchParams(text ? { q: text } : {}, { replace: true });
  }

  // the backend searches by office name or number (/offices/search?q=)
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await searchOffices(search, controller.signal);
        setOffices(response.data);
        setLoading(false);
      } catch (err) {
        if (axios.isCancel(err)) return;
        setError(readError(err));
        setLoading(false);
      }
    }, 400);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [search, reload]);

  async function handleDelete(office) {
    if (!window.confirm(`Delete office ${office.officeNumber} - ${office.name}?`)) return;
    setMessage(""); setError("");
    try {
      const response = await deleteOffice(office.officeNumber);
      setMessage(response.data);
      setReload((n) => n + 1);
    } catch (err) {
      setError(readError(err));   // 409 when a doctor uses this office
    }
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2>Offices ({offices.length})</h2>
        <Link to="/offices/new">+ New office</Link>
      </div>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <input placeholder="Search by office name or number…" value={search}
             onChange={handleSearchChange} style={{ marginBottom: 16 }} />

      {loading ? (
        <p>Loading…</p>
      ) : (
        <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr><th>Number</th><th>Name</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {offices.map((office) => (
              <tr key={office.id}>
                <td>{office.officeNumber}</td>
                <td>{office.name}</td>
                <td>
                  <Link to={`/offices/${office.id}/edit`}>Edit</Link>{" "}
                  <button onClick={() => handleDelete(office)} style={{ color: "crimson" }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default OfficePage;
