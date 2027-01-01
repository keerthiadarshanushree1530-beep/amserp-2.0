export default function ProgressBar() {
  return (
    <div className="progress-container fixed top-0 left-0 w-full h-1.5 bg-emerald-500/20 overflow-hidden z-50">
      <div className="progress w-full h-full bg-gradient-to-r from-[#065F46] via-[#059669] to-[#34D399] origin-left-right"></div>
    </div>
  );
}
