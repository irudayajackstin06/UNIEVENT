import React from "react";
import { getFeedbackByEvent } from "@/lib/feedback";
import { Star } from "lucide-react";

interface Props {
  eventId: string;
}

const FeedbackList: React.FC<Props> = ({ eventId }) => {
  const list = getFeedbackByEvent(eventId);

  if (!list || list.length === 0) return <div className="text-sm text-muted-foreground">No feedback yet.</div>;

  return (
    <div className="space-y-3">
      {list.map((f) => (
        <div key={f.id} className="border rounded p-3 bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-sm font-medium">{f.author || (f.email || "Anonymous")}</div>
              <div className="flex items-center text-sm text-yellow-500">
                {[1,2,3,4,5].map((n) => (
                  <Star key={n} className={`h-4 w-4 ${n <= f.rating ? "" : "text-gray-200"}`} />
                ))}
              </div>
            </div>
            <div className="text-xs text-muted-foreground">{new Date(f.createdAt).toLocaleString()}</div>
          </div>
          {f.comment && <div className="mt-2 text-sm text-muted-foreground">{f.comment}</div>}
        </div>
      ))}
    </div>
  );
};

export default FeedbackList;
