const riskMap = {
  low: 'bg-green-100 text-green-700',
  medium: 'bg-orange-100 text-orange-700',
  high: 'bg-red-100 text-red-700'
};

export default function DealRiskBadge({ risk }) {
  const value = risk || 'medium';
  return <span className={`rounded-full px-2 py-1 text-xs font-semibold ${riskMap[value] || riskMap.medium}`}>{value}</span>;
}