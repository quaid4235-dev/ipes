import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client.js';

function fmtDateTime(dt) {
  if (!dt) return '';
  return new Date(dt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Karachi' });
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/admin/dashboard').then(setData).catch(() => {}); }, []);

  return (
    <>
      <h1>Dashboard</h1>
      {data && (
        <>
          <div className="stats">
            {Object.entries(data.stats).map(([label, count]) => (
              <div className="stat" key={label}><b>{count}</b>{label}</div>
            ))}
          </div>
          <h2 className="mt">Recent applications</h2>
          {data.recent.length ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Reference</th><th>Name</th><th>Course</th><th>Status</th><th>Received</th></tr></thead>
                <tbody>
                  {data.recent.map((r) => (
                    <tr key={r._id}>
                      <td><Link to={`/admin/applications/${r._id}`}>{r.reference}</Link></td>
                      <td>{r.fullName}</td>
                      <td>{r.course?.name}</td>
                      <td><span className={`status st-${r.status}`}>{r.status}</span></td>
                      <td>{fmtDateTime(r.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <div className="empty"><p>No applications yet.</p></div>}
        </>
      )}
    </>
  );
}
