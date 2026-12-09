
const riskStyles = {
  low: 'bg-green-500/10 text-green-400',
  medium: 'bg-yellow-500/10 text-yellow-400',
  high: 'bg-orange-500/10 text-orange-400',
  critical: 'bg-red-500/10 text-red-400'
};

export default function SuspiciousLogsTable({ results = [] }) {
  const suspicious = results
    .filter(item => item.riskScore >= 60)
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 10);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
      <div className="border-b border-slate-700 p-5">
        <h3 className="text-lg font-semibold text-white">
          Suspicious Security Events
        </h3>

        <p className="mt-1 text-sm text-slate-400">
          Highest-risk events from the latest analysis
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800 text-slate-400">
            <tr>
              <th className="p-4">Event</th>
              <th className="p-4">Source IP</th>
              <th className="p-4">Risk Score</th>
              <th className="p-4">Risk Level</th>
              <th className="p-4">Anomaly</th>
            </tr>
          </thead>

          <tbody>
            {suspicious.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-6 text-center text-slate-400">
                  No suspicious events found.
                </td>
              </tr>
            ) : (
              suspicious.map((item, index) => (
                <tr
                  key={item.logId || index}
                  className="border-t border-slate-800 text-slate-300"
                >
                  <td className="max-w-xs p-4">
                    <p className="truncate font-medium text-white">
                      {item.eventType || 'General'}
                    </p>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {item.message}
                    </p>
                  </td>

                  <td className="p-4">
                    {item.sourceIp || 'Unknown'}
                  </td>

                  <td className="p-4 font-bold">
                    {item.riskScore}/100
                  </td>

                  <td className="p-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                      riskStyles[item.riskLevel] || 'bg-slate-700 text-white'
                    }`}>
                      {item.riskLevel}
                    </span>
                  </td>

                  <td className="p-4">
                    {item.isAnomaly ? 'Yes' : 'No'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
