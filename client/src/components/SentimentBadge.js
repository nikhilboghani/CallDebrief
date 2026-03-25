const toneMap = {
  positive: 'bg-green-100 text-green-700',
  neutral: 'bg-yellow-100 text-yellow-800',
  negative: 'bg-red-100 text-red-700'
};

export default function SentimentBadge({ sentiment }) {
  const value = sentiment || 'neutral';
  return <span className={`rounded-full px-2 py-1 text-xs font-semibold ${toneMap[value] || toneMap.neutral}`}>{value}</span>;
}