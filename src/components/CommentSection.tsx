import React, { useState } from "react";
import { getCommentsByEvent, addComment } from "@/lib/feedback";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface Props {
  eventId: string;
}

const CommentSection: React.FC<Props> = ({ eventId }) => {
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("");
  const [comments, setComments] = useState(() => getCommentsByEvent(eventId));
  const { toast } = useToast();

  const submit = () => {
    if (!content.trim()) return toast({ title: "Empty", description: "Please write a comment before submitting." });
    const c = addComment({ eventId, author: author || undefined, content: content.trim() });
    setComments((s) => [c, ...s]);
    setContent("");
    setAuthor("");
    toast({ title: "Posted", description: "Your comment was added." });
  };

  return (
    <div className="space-y-3">
      <div className="text-sm font-medium">Discussion</div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <Input placeholder="Your name (optional)" value={author} onChange={(e) => setAuthor(e.target.value)} />
        <div className="md:col-span-2">
          <Textarea placeholder="Write a comment" value={content} onChange={(e) => setContent(e.target.value)} rows={2} />
        </div>
      </div>
      <div className="flex justify-end">
        <Button onClick={submit}>Post Comment</Button>
      </div>

      <div className="space-y-2">
        {comments.length === 0 && <div className="text-sm text-muted-foreground">No comments yet.</div>}
        {comments.map((c) => (
          <div key={c.id} className="border rounded p-2 bg-white">
            <div className="flex justify-between">
              <div className="text-sm font-medium">{c.author || "Anonymous"}</div>
              <div className="text-xs text-muted-foreground">{new Date(c.createdAt).toLocaleString()}</div>
            </div>
            <div className="text-sm text-muted-foreground mt-1">{c.content}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommentSection;
