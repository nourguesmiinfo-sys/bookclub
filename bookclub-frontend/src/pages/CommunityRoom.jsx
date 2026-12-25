
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  MessageCircle,
  Send,
  Trash2,
  Users,
  Pencil,
  Flag,
  ArrowLeft
} from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CommunityRoom() {
  const { id } = useParams();
  const { user } = useAuth();

  const [community, setCommunity] = useState(null);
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

  // Load the selected community and its discussions.
  useEffect(() => {
    let cancelled = false;

    async function loadRoom() {
      if (!user) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const communitiesResponse = await api.get('/communities');

        const selectedCommunity = communitiesResponse.data.find(
          item => String(item.id) === String(id)
        );

        if (!selectedCommunity) {
          throw new Error('Community not found.');
        }

        if (!selectedCommunity.joined) {
          throw new Error('You must join this community first.');
        }

        const postsResponse = await api.get(
          `/posts/communities/${id}`
        );

        if (cancelled) return;

        setCommunity(selectedCommunity);
        setPosts(postsResponse.data);

        postsResponse.data.forEach(post => {
          loadLikes(post.id);
          loadComments(post.id);
        });

      } catch (err) {
        if (cancelled) return;

        console.error('Could not load community room:', err);

        setError(
          err.response?.data?.message ||
          err.message ||
          'Could not load this community.'
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadRoom();

    return () => {
      cancelled = true;
    };
  }, [id, user]);

  async function loadLikes(postId) {
    try {
      const response = await api.get(`/posts/${postId}/likes`);

      setLikes(current => ({
        ...current,
        [postId]: response.data
      }));
    } catch (err) {
      console.error('Could not load likes:', err);
    }
  }

  async function toggleLike(postId) {
    if (likeLoading[postId]) return;

    setLikeLoading(current => ({
      ...current,
      [postId]: true
    }));

    try {
      if (likes[postId]?.likedByCurrentUser) {
        await api.delete(`/posts/${postId}/likes`);
      } else {
        await api.post(`/posts/${postId}/likes`);
      }

      await loadLikes(postId);
    } catch (err) {
      console.error('Could not update like:', err);
      setError('Could not update your like.');
    } finally {
      setLikeLoading(current => ({
        ...current,
        [postId]: false
      }));
    }
  }

  async function loadComments(postId) {
    setCommentLoading(current => ({
      ...current,
      [postId]: true
    }));

    try {
      const response = await api.get(
        `/posts/${postId}/comments`
      );

      setComments(current => ({
        ...current,
        [postId]: response.data
      }));
    } catch (err) {
      console.error('Could not load comments:', err);
    } finally {
      setCommentLoading(current => ({
        ...current,
        [postId]: false
      }));
    }
  }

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
    } catch (err) {
      console.error('Could not publish comment:', err);
      setError('Could not publish your comment.');
    } finally {
      setCommentSubmitting(current => ({
        ...current,
        [postId]: false
      }));
    }
  }

  async function deleteComment(postId, commentId) {
    if (!window.confirm('Delete this comment?')) return;

    try {
      await api.delete(`/comments/${commentId}`);

      setComments(current => ({
        ...current,
        [postId]: current[postId].filter(
          comment => comment.id !== commentId
        )
      }));
    } catch (err) {
      console.error('Could not delete comment:', err);
      setError('Could not delete your comment.');
    }
  }

  function startEditing(post) {
    setEditingPostId(post.id);
    setEditContent(post.content);
  }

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
    } catch (err) {
      console.error('Could not edit post:', err);
      setError('Could not update your post.');
    } finally {
      setEditLoading(false);
    }
  }

  async function createPost(e) {
    e.preventDefault();

    if (!content.trim()) return;

    setSubmitting(true);
    setError('');

    try {
      const response = await api.post(
        `/posts/communities/${id}`,
        { content: content.trim() }
      );

      setPosts(current => [response.data, ...current]);
      setContent('');

      loadLikes(response.data.id);
      loadComments(response.data.id);
    } catch (err) {
      console.error('Could not publish post:', err);
      setError(
        err.response?.data?.message ||
        'Could not publish your post.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function deletePost(postId) {
    if (!window.confirm('Delete this post?')) return;

    try {
      await api.delete(`/posts/${postId}`);

      setPosts(current =>
        current.filter(post => post.id !== postId)
      );
    } catch (err) {
      console.error('Could not delete post:', err);
      setError('Could not delete this post.');
    }
  }

  async function submitPostReport(e, postId) {
    e.preventDefault();

    if (!reportReason) return;

    setReportLoading(true);
    setReportMessage({ postId: null, message: '' });

    try {
      await api.post('/reports', {
        reason: reportReason,
        description: reportDescription.trim(),
        postId
      });

      setReportMessage({
        postId,
        message: 'Report submitted successfully.'
      });

      setReportingPostId(null);
      setReportReason('');
      setReportDescription('');
    } catch (err) {
      setReportMessage({
        postId,
        message:
          err.response?.data?.message ||
          'Could not submit your report.'
      });
    } finally {
      setReportLoading(false);
    }
  }

  if (!user) {
    return (
      <main className="community-page">
        <section className="community-content">
          <div className="community-login">
            <MessageCircle size={40} />
            <h3>Join the conversation!</h3>
            <p>Please log in to access community discussions.</p>
            <Link to="/" className="primary-btn">
              Back to library
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="community-page">

      <section className="community-hero">
        <Link
          to="/communities"
          className="back-link"
          style={{ color: '#f4e5c9' }}
        >
          <ArrowLeft size={17} />
          All communities
        </Link>

        <span className="community-label">
          BOOK CLUB COMMUNITY ROOM
        </span>

        {loading ? (
          <h1>Loading community...</h1>
        ) : (
          <>
            <h1>{community?.name || 'Community discussions'}</h1>
            <p>
              {community?.description ||
                'Share your thoughts with fellow readers.'}
            </p>
          </>
        )}
      </section>

      <section className="community-content">

        {loading ? (
          <p>Loading discussions...</p>
        ) : error && !community ? (
          <div className="community-login">
            <Users size={40} />
            <h3>Community unavailable</h3>
            <p>{error}</p>
            <Link to="/communities" className="primary-btn">
              Back to communities
            </Link>
          </div>
        ) : (
          <>
            <div className="community-heading">
              <Users size={30} />
              <h2>{community?.name}</h2>
              <p>
                {community?.category} · {community?.memberCount} members
              </p>
              <p>
                Talk about books, share recommendations,
                and exchange ideas with other members.
              </p>
            </div>

            <form
              className="community-post-form"
              onSubmit={createPost}
            >
              <h3>Start a discussion</h3>

              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder={`What would you like to discuss with ${community?.name} readers?`}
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

            <div className="community-posts">
              <h2>Discussions in {community?.name}</h2>

              {posts.length === 0 ? (
                <div className="community-empty">
                  <MessageCircle size={45} />
                  <h3>Start the first discussion!</h3>
                  <p>
                    This room is waiting for its first book conversation.
                  </p>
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
                            title="Edit post"
                          >
                            <Pencil size={18} />
                          </button>

                          <button
                            type="button"
                            className="community-delete"
                            onClick={() => deletePost(post.id)}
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

                    <button
                      type="button"
                      className="community-report-btn"
                      onClick={() => {
                        setReportingPostId(
                          reportingPostId === post.id ? null : post.id
                        );
                        setReportMessage({ postId: null, message: '' });
                      }}
                    >
                      <Flag size={16} />
                      Report
                    </button>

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
                          <option value="Inappropriate content">
                            Inappropriate content
                          </option>
                          <option value="False information">
                            False information
                          </option>
                          <option value="Other">Other</option>
                        </select>

                        <textarea
                          value={reportDescription}
                          onChange={e => setReportDescription(e.target.value)}
                          placeholder="Explain your report (optional)"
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

                    {reportMessage.postId === post.id &&
                      reportMessage.message && (
                        <p className="community-report-message">
                          {reportMessage.message}
                        </p>
                      )}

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

                    <div className="community-comments">
                      <div className="community-comments-title">
                        <MessageCircle size={17} />
                        <span>Comments</span>
                        <span className="community-comment-count">
                          {(comments[post.id] || []).length}
                        </span>
                      </div>

                      <button
                        type="button"
                        className="community-load-comments"
                        onClick={() => loadComments(post.id)}
                      >
                        {commentLoading[post.id]
                          ? 'Loading comments...'
                          : 'View comments'}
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
                                  onClick={() =>
                                    deleteComment(post.id, comment.id)
                                  }
                                  title="Delete comment"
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
