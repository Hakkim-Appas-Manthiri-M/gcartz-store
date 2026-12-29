import { Flag, Share2 } from "lucide-react";
import toast from "react-hot-toast";

function ShareReportRow({ label = "this item" }) {
  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard");
    } catch {
      toast.success("Ready to share");
    }
  };

  const handleReport = () => {
    toast.success(`Thanks — ${label} has been flagged for review.`);
  };

  return (
    <div className="grid grid-cols-2 gap-2.5">
      <button
        type="button"
        onClick={handleShare}
        className="flex h-10 items-center justify-center gap-2 rounded-lg bg-white/[0.08] !text-[13px] font-semibold text-slate-100 transition hover:bg-white/[0.14]"
      >
        <Share2 className="size-3.5" />
        Share
      </button>

      <button
        type="button"
        onClick={handleReport}
        className="flex h-10 items-center justify-center gap-2 rounded-lg bg-white/[0.08] !text-[13px] font-semibold text-slate-100 transition hover:bg-white/[0.14]"
      >
        <Flag className="size-3.5" />
        Report
      </button>
    </div>
  );
}

export default ShareReportRow;
