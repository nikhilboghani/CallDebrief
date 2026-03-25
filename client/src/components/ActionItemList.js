export default function ActionItemList({ items = [], onToggle }) {
  if (!items.length) {
    return <p className="text-sm text-slate-500">No action items yet.</p>;
  }

  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item._id} className="flex items-start gap-2 rounded-lg border border-slate-200 p-2">
          {onToggle ? (
            <input
              className="mt-1"
              type="checkbox"
              checked={Boolean(item.done)}
              onChange={(e) => onToggle(item._id, e.target.checked)}
            />
          ) : null}
          <div className="text-sm">
            <p className={item.done ? 'line-through text-slate-400' : 'text-slate-800'}>{item.task}</p>
            <p className="text-xs text-slate-500">Owner: {item.owner || 'Unassigned'} {item.dueDate ? `| Due: ${item.dueDate}` : ''}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}