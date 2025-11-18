import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Star } from "lucide-react";
import { addFeedback } from "@/lib/feedback";
import { useToast } from "@/hooks/use-toast";

interface Props {
  eventId: string;
  onSubmitted?: () => void;
}

const FeedbackForm: React.FC<Props> = ({ eventId, onSubmitted }) => {
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const submit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      addFeedback({ eventId, author: name || undefined, email: email || undefined, rating, comment: comment || undefined });
      toast({ title: "Thanks!", description: "Your feedback was recorded." });
      setComment("");
      setName("");
      setEmail("");
      onSubmitted?.();
    } catch (e) {
      console.error(e);
      toast({ title: "Error", description: "Could not save feedback." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="text-sm font-medium">Your rating</div>
        <div className="flex gap-1">
          {[1,2,3,4,5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} className={`p-1 rounded ${n <= rating ? "text-yellow-500" : "text-gray-300"}`} aria-label={`Rate ${n}`}>
              <Star className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <Input placeholder="Your name (optional)" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>

      <Textarea placeholder="Tell us what you thought" value={comment} onChange={(e) => setComment(e.target.value)} rows={3} />

      <div className="flex justify-end">
        <Button onClick={submit} disabled={isSubmitting}>
          Submit Feedback
        </Button>
      </div>
    </div>
  );
};

export default FeedbackForm;
