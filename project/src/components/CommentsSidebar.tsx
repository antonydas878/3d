import { useState, useEffect } from 'react';
import { MessageSquare, Send, Check, X } from 'lucide-react';
import { useModelStore } from '../store/modelStore';
import { useAuthStore } from '../store/authStore';

interface CommentsSidebarProps {
  modelId: string;
}

export default function CommentsSidebar({ modelId }: CommentsSidebarProps) {
  const [newComment, setNewComment] = useState('');
  const { comments, fetchComments, addComment, toggleCommentResolved } = useModelStore();
  const { user, profile } = useAuthStore();

  useEffect(() => {
    fetchComments(modelId);
  }, [modelId, fetchComments]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    try {
      await addComment(modelId, user.id, newComment.trim());
      setNewComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col">
      <div className="p-4 border-b border-slate-800">
        <div className="flex items-center gap-2 text-white font-semibold">
          <MessageSquare className="w-5 h-5" />
          Comments ({comments.length})
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {comments.length === 0 ? (
          <div className="text-center text-slate-400 py-8">
            <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No comments yet</p>
            <p className="text-xs mt-1">Be the first to add feedback</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div
              key={comment.id}
              className={`bg-slate-800 rounded-lg p-3 border transition-colors ${
                comment.is_resolved
                  ? 'border-green-500/30 opacity-60'
                  : 'border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="text-white text-sm font-medium mb-1">
                    {profile?.full_name || 'User'}
                  </div>
                  <div className="text-slate-400 text-xs">
                    {formatDate(comment.created_at)}
                  </div>
                </div>
                <button
                  onClick={() => toggleCommentResolved(comment.id, !comment.is_resolved)}
                  className={`p-1 rounded transition-colors ${
                    comment.is_resolved
                      ? 'bg-green-500/20 text-green-400'
                      : 'bg-slate-700 text-slate-400 hover:text-white'
                  }`}
                  title={comment.is_resolved ? 'Mark as unresolved' : 'Mark as resolved'}
                >
                  {comment.is_resolved ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                </button>
              </div>

              <p className="text-slate-300 text-sm leading-relaxed">
                {comment.content}
              </p>

              {comment.position_x !== null && (
                <div className="mt-2 text-xs text-slate-500">
                  📍 Pinned at position
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-slate-800">
        <form onSubmit={handleAddComment} className="flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-500"
          />
          <button
            type="submit"
            disabled={!newComment.trim()}
            className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
