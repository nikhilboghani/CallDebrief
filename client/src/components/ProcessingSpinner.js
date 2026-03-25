export default function ProcessingSpinner({ text = 'Processing call...' }) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />
      <p className="text-sm text-slate-700">{text}</p>
    </div>
  );
}