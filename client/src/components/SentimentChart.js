import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const mapToScore = { negative: 1, neutral: 2, positive: 3 };

export default function SentimentChart({ calls = [] }) {
  const data = calls
    .filter((call) => call.debrief?.sentiment)
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((call) => ({
      name: new Date(call.date).toLocaleDateString(),
      sentiment: mapToScore[call.debrief.sentiment] || 2
    }));

  if (!data.length) {
    return <p className="text-sm text-slate-500">Not enough analyzed calls for a trend line.</p>;
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <LineChart data={data}>
          <XAxis dataKey="name" fontSize={12} />
          <YAxis domain={[1, 3]} tickCount={3} fontSize={12} />
          <Tooltip />
          <Line type="monotone" dataKey="sentiment" stroke="#106ec7" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}