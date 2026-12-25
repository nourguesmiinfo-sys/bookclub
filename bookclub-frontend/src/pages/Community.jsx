
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Send, Trash2, Users, Pencil, Flag } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Community() {
  const { user } = useAuth();

  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [comments, setComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [commentLoading, setCommentLoading] = useState({});
  const [commentSubmitting, setCommentSubmitting] = useState({});
  const [likes, setLikes] = useState({});
  const [likeLoading, setLikeLoading] = useState({});
  const [editingPostId, setEditingPostId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [reportingPostId, setReportingPostId] = useState(null);
const [reportReason, setReportReason] = useState('');
const [reportDescription, setReportDescription] = useState('');
const [reportLoading, setReportLoading] = useState(false);
const [reportMessage, setReportMessage] = useState({
  postId: null,
  message: ''
});
  // Load community posts
  useEffect(() => {
    if (!user) {
      setPosts([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    api.get('/posts')
    .then(response => {
        setPosts(response.data);
        response.data.forEach(post => {
            loadLikes(post.id);
            loadComments(post.id);
        });
    })
    .catch(error => {
        console.error('Could not load posts:', error);
        setError('Could not load community posts.');
    })
    .finally(() => setLoading(false));}, [user]);
  // Load likes for a specific post
  async function loadLikes(postId) {
  try {
    const response = await api.get(`/posts/${postId}/likes`);

    setLikes(current => ({
      ...current,
      [postId]: response.data
    }));
  } catch (error) {
    console.error('Could not load likes:', error);
  }
  }
  // Like or unlike a post
async function toggleLike(postId) {
  if (likeLoading[postId]) return;

  setLikeLoading(current => ({
    ...current,
    [postId]: true
  }));

  try {
    const isLiked = likes[postId]?.likedByCurrentUser;

    if (isLiked) {
      await api.delete(`/posts/${postId}/likes`);
    } else {
      await api.post(`/posts/${postId}/likes`);
    }

    await loadLikes(postId);

  } catch (error) {
    console.error('Could not update like:', error);
    setError('Could not update your like. Please try again.');
  } finally {
    setLikeLoading(current => ({
      ...current,
      [postId]: false
    }));
  }
}
  // Load comments for a specific post
  async function loadComments(postId) {
  setCommentLoading(current => ({
    ...current,
    [postId]: true
  }));

  try {
    const response = await api.get(`/posts/${postId}/comments`);

    setComments(current => ({
      ...current,
      [postId]: response.data
    }));
  } catch (error) {
    console.error('Could not load comments:', error);
  } finally {
    setCommentLoading(current => ({
      ...current,
      [postId]: false
    }));
  }
  }
  // Create a comment
   async function createComment(e, postId) {
        e.preventDefault();

  const text = commentInputs[postId]?.trim();

  if (!text) return;

  setCommentSubmitting(current => ({
    ...current,
    [postId]: true
  }));

  try {
    const response = await api.post(
      `/posts/${postId}/comments`,
      { content: text }
    );

    setComments(current => ({
      ...current,
      [postId]: [...(current[postId] || []), response.data]
    }));

    setCommentInputs(current => ({
      ...current,
      [postId]: ''
    }));
  } catch (error) {
    console.error('Could not create comment:', error);
    setError('Could not publish your comment.');
  } finally {
    setCommentSubmitting(current => ({
      ...current,
      [postId]: false
    }));
  }
  }
  // Delete your own comment
async function deleteComment(postId, commentId) {
  const confirmed = window.confirm(
    'Are you sure you want to delete this comment?'
  );

  if (!confirmed) return;

  try {
    await api.delete(`/comments/${commentId}`);

    setComments(current => ({
      ...current,
      [postId]: current[postId].filter(
        comment => comment.id !== commentId
      )
    }));
  } catch (error) {
    console.error('Could not delete comment:', error);
    setError('Could not delete your comment.');
  }
}
// Start editing a post
function startEditing(post) {
  setEditingPostId(post.id);
  setEditContent(post.content);
}
// Save edited post
async function saveEdit(postId) {
  if (!editContent.trim()) return;

  setEditLoading(true);
  setError('');

  try {
    const response = await api.put(`/posts/${postId}`, {
      content: editContent.trim()
    });

    setPosts(current =>
      current.map(post =>
        post.id === postId ? response.data : post
      )
    );

    setEditingPostId(null);
    setEditContent('');

  } catch (error) {
    console.error('Could not update post:', error);
    setError('Could not update your post. Please try again.');
  } finally {
    setEditLoading(false);
  }
}
  // Create a post
  async function createPost(e) {
    e.preventDefault();

    if (!content.trim()) return;

    setSubmitting(true);
    setError('');

    try {
      const response = await api.post('/posts', {
        content: content.trim()
      });

      setPosts(current => [response.data, ...current]);
      setContent('');
    } catch (error) {
      console.error('Could not create post:', error);
      setError('Could not publish your post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

// Submit a report for a post
async function submitPostReport(e, postId) {
  e.preventDefault();

  if (!reportReason) return;

  setReportLoading(true);
  setReportMessage({ postId: null, message: '' });

  try {
    await api.post('/reports', {
      reason: reportReason,
      description: reportDescription.trim(),
      postId: postId
    });

    setReportMessage({
  postId: postId,
  message: 'Report submitted successfully.'
});
    setReportingPostId(null);
    setReportReason('');
    setReportDescription('');

  } catch (error) {
    console.error('Could not submit report:', error);
    setReportMessage({
  postId: postId,
  message: error.response?.data?.message || 'Could not submit your report.'
});
  } finally {
    setReportLoading(false);
  }
}


  // Delete your own post
  async function deletePost(postId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this post?'
    );

    if (!confirmed) return;

    try {
      await api.delete(`/posts/${postId}`);

      setPosts(current =>
        current.filter(post => post.id !== postId)
      );
    } catch (error) {
      console.error('Could not delete post:', error);
      setError('Could not delete this post.');
    }
  }

  return (
    <main className="community-page">

      <section className="community-hero">
        <span className="community-label">
          THE BOOK CLUB COMMUNITY
        </span>

        <h1>Every book brings us closer.</h1>

        <p>
          Share your thoughts, discover new stories,
          and connect with readers who love books as much as you do.
        </p>
      </section>

      <section className="community-content">

        <div className="community-heading">
          <Users size={30} />
          <h2>Welcome to our community!</h2>
          <p>
            A place to share your reading journey,
            discuss your favorite books, and meet fellow readers.
          </p>
        </div>

        {!user ? (
          <div className="community-login">
            <MessageCircle size={40} />
            <h3>Join the conversation!</h3>
            <p>Please log in to read and share community posts.</p>
            <Link to="/" className="primary-btn">
              Back to library
            </Link>
          </div>
        ) : (
          <>
            {/* Create a post */}
            <form className="community-post-form" onSubmit={createPost}>
              <h3>Share something with the community</h3>

              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="What are you reading? Share your thoughts..."
                maxLength={2000}
                rows={4}
                required
              />

              <div className="community-form-bottom">
                <span>{content.length}/2000 characters</span>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={submitting || !content.trim()}
                >
                  <Send size={16} />
                  {submitting ? 'Publishing...' : 'Publish post'}
                </button>
              </div>
            </form>

            {error && (
              <p className="community-error">{error}</p>
            )}

            {/* Posts */}
            <div className="community-posts">
              <h2>Community discussions</h2>

              {loading ? (
                <p>Loading community posts...</p>
              ) : posts.length === 0 ? (
                <div className="community-empty">
                  <MessageCircle size={45} />
                  <h3>It's quiet here... for now!</h3>
                  <p>Be the first to share something with our readers.</p>
                </div>
              ) : (
                posts.map(post => (
                  <article className="community-post" key={post.id}>
                    <div className="community-post-header">
                      <div className="community-author">
                        <div className="community-avatar">
                          {post.authorName?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <h3>{post.authorName}</h3>
                          <span>
                            {new Date(post.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {post.authorEmail === user.email && (
  <div className="community-post-actions">
    <button
      type="button"
      className="community-edit"
      onClick={() => startEditing(post)}
      aria-label="Edit your post"
      title="Edit post"
    >
      <Pencil size={18} />
    </button>

    <button
      type="button"
      className="community-delete"
      onClick={() => deletePost(post.id)}
      aria-label="Delete your post"
      title="Delete post"
    >
      <Trash2 size={18} />
    </button>
  </div>
)}
                    </div>

                    {editingPostId === post.id ? (
  <div className="community-edit-form">
    <textarea
      value={editContent}
      onChange={e => setEditContent(e.target.value)}
      maxLength={2000}
      rows={4}
    />

    <div className="community-edit-actions">
      <button
        type="button"
        className="primary-btn"
        onClick={() => saveEdit(post.id)}
        disabled={editLoading || !editContent.trim()}
      >
        {editLoading ? 'Saving...' : 'Save changes'}
      </button>

      <button
        type="button"
        className="community-cancel-edit"
        onClick={() => {
          setEditingPostId(null);
          setEditContent('');
        }}
        disabled={editLoading}
      >
        Cancel
      </button>
    </div>
  </div>
) : (
  <p className="community-post-content">
    {post.content}
  </p>
)}


{/* Report post button */}
<button
  type="button"
  className="community-report-btn"
  onClick={() => {
    setReportingPostId(
      reportingPostId === post.id ? null : post.id
    );
    setReportMessage('');
  }}
>
  <Flag size={16} />
  Report
</button>

{/* Report form */}
{reportingPostId === post.id && (
  <form
    className="community-report-form"
    onSubmit={e => submitPostReport(e, post.id)}
  >
    <h4>Report this post</h4>

    <select
      value={reportReason}
      onChange={e => setReportReason(e.target.value)}
      required
    >
      <option value="">Select a reason</option>
      <option value="Spam">Spam</option>
      <option value="Harassment">Harassment</option>
      <option value="Inappropriate content">Inappropriate content</option>
      <option value="False information">False information</option>
      <option value="Other">Other</option>
    </select>

    <textarea
      value={reportDescription}
      onChange={e => setReportDescription(e.target.value)}
      placeholder="Explain why you are reporting this post (optional)"
      maxLength={1000}
      rows={3}
    />

    <button
      type="submit"
      disabled={reportLoading || !reportReason}
    >
      {reportLoading ? 'Submitting...' : 'Submit report'}
    </button>

    <button
      type="button"
      onClick={() => {
        setReportingPostId(null);
        setReportReason('');
        setReportDescription('');
      }}
    >
      Cancel
    </button>
  </form>
)}

{reportMessage.postId === post.id && reportMessage.message && (
  <p className="community-report-message">
    {reportMessage.message}
  </p>
)}

                    {/* Like button */}
<div className="community-likes">
  <button
    type="button"
    className={`community-like-btn ${
      likes[post.id]?.likedByCurrentUser ? 'liked' : ''
    }`}
    onClick={() => toggleLike(post.id)}
    disabled={likeLoading[post.id]}
  >
    ❤️
    {likeLoading[post.id]
      ? ' Updating...'
      : likes[post.id]?.likedByCurrentUser
        ? ' Liked'
        : ' Like'}
  </button>

  <span className="community-like-count">
    {likes[post.id]?.count ?? 0} likes
  </span>
</div>
                    {/* Comments section */}
                    <div className="community-comments">
                        <div className="community-comments-title">
                            <MessageCircle size={17} />
                            <span>Comments</span>
                            <span className="community-comment-count">
                                {(comments[post.id] || []).length}
                            </span>
                        </div>
                        <button
                        type="button" className="community-load-comments" onClick={() => loadComments(post.id)}>
                            {commentLoading[post.id]
                            ? 'Loading comments...': 'View comments'}
                        </button>

  {(comments[post.id] || []).map(comment => (
    <div className="community-comment" key={comment.id}>

      <div className="community-comment-avatar">
        {comment.authorName?.charAt(0).toUpperCase()}
      </div>

      <div className="community-comment-body">

        <div className="community-comment-header">
          <strong>{comment.authorName}</strong>

          <span>
            {new Date(comment.createdAt).toLocaleString()}
          </span>

          {comment.authorEmail === user.email && (
            <button
              type="button"
              className="community-comment-delete"
              onClick={() => deleteComment(post.id, comment.id)}
              title="Delete comment"
              aria-label="Delete your comment"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>

        <p>{comment.content}</p>

      </div>
    </div>
  ))}

  <form
    className="community-comment-form"
    onSubmit={e => createComment(e, post.id)}
  >
    <input
      type="text"
      placeholder="Write a comment..."
      value={commentInputs[post.id] || ''}
      onChange={e =>
        setCommentInputs(current => ({
          ...current,
          [post.id]: e.target.value
        }))
      }
      maxLength={2000}
      required
    />

    <button
      type="submit"
      disabled={
        commentSubmitting[post.id] ||
        !commentInputs[post.id]?.trim()
      }
      aria-label="Publish comment"
      title="Publish comment"
    >
      <Send size={16} />
    </button>
  </form>

</div>

                  </article>
                ))
              )}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
