import { useEffect, useState } from "react";
import api from "../lib/api";
import { useAuth } from "../state/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/api/ping");
        setData(res.data);
      } catch (e: any) {
        setErr(e?.response?.data?.error ?? e?.message ?? "Failed");
      }
    })();
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h1>Dashboard</h1>
      <pre>User: {JSON.stringify(user, null, 2)}</pre>
      {err && <p style={{ color: "tomato" }}>{err}</p>}
      <pre>{JSON.stringify(data, null, 2)}</pre>

      <button
        onClick={async () => {
          const res = await api.post("/public/echo", { ping: "from React" });
          setData(res.data);
        }}
      >
        POST /public/echo
      </button>

      <button onClick={logout} style={{ marginLeft: 12 }}>Logout</button>
    </div>
  );
}