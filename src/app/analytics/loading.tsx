export default function AnalyticsLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="rounded-3xl bg-surface/80 border border-white/[0.08] p-6 sm:p-8 h-40" />
      <div className="flex flex-wrap gap-2">
        <div className="h-10 w-28 rounded-2xl bg-surface/60 border border-white/[0.06]" />
        <div className="h-10 w-40 rounded-2xl bg-surface/60 border border-white/[0.06]" />
        <div className="h-10 w-36 rounded-2xl bg-surface/60 border border-white/[0.06]" />
        <div className="h-10 w-40 rounded-2xl bg-surface/60 border border-white/[0.06]" />
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="h-28 rounded-3xl bg-surface/70 border border-white/[0.08]" />
        <div className="h-28 rounded-3xl bg-surface/70 border border-white/[0.08]" />
        <div className="h-28 rounded-3xl bg-surface/70 border border-white/[0.08]" />
        <div className="h-28 rounded-3xl bg-surface/70 border border-white/[0.08]" />
      </div>
      <div className="h-80 rounded-3xl bg-surface/70 border border-white/[0.08]" />
    </div>
  );
}
