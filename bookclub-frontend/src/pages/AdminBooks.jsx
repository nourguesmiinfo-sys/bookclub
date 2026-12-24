
import React, { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
    Search,
    BookOpen,
    Edit,
    Trash2,
    RefreshCw,
    X,
    Save,
    AlertCircle
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import './AdminBooks.css';

function AdminBooks() {
    const { user } = useAuth();

    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [search, setSearch] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [selectedBook, setSelectedBook] = useState(null);
    const [form, setForm] = useState({
        title: '',
        description: '',
        genre: '',
        coverUrl: '',
        readingTime: ''
    });

    async function fetchBooks() {
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/books');
            setBooks(response.data);
        } catch (err) {
            console.error('Could not load books:', err);
            setError('Unable to load books. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (user?.role === 'ADMIN') {
            fetchBooks();
        }
    }, [user]);

    const filteredBooks = useMemo(() => {
        const term = search.toLowerCase();

        return books.filter(book =>
            (book.title || '').toLowerCase().includes(term) ||
            (book.author || '').toLowerCase().includes(term) ||
            (book.genre || '').toLowerCase().includes(term)
        );
    }, [books, search]);

    function openEditModal(book) {
        setSelectedBook(book);

        setForm({
            title: book.title || '',
            description: book.description || '',
            genre: book.genre || '',
            coverUrl: book.coverUrl || '',
            readingTime: book.readingTime || ''
        });

        setError('');
        setSuccess('');
    }

    function closeEditModal() {
        if (actionLoading) return;
        setSelectedBook(null);
    }

    function handleChange(e) {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    }

    async function saveBook(e) {
        e.preventDefault();

        if (!form.title.trim()) {
            setError('Book title is required.');
            return;
        }

        setActionLoading(true);
        setError('');
        setSuccess('');

        try {
            await api.put(`/books/${selectedBook.id}`, {
                ...form,
                title: form.title.trim()
            });

            setSuccess('Book updated successfully!');
            setSelectedBook(null);
            await fetchBooks();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update this book.'
            );
        } finally {
            setActionLoading(false);
        }
    }

    async function deleteBook(book) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${book.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        setDeletingId(book.id);
        setError('');
        setSuccess('');

        try {
            await api.delete(`/books/${book.id}`);
            setSuccess('Book deleted successfully!');
            await fetchBooks();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete this book.'
            );
        } finally {
            setDeletingId(null);
        }
    }

    if (!user || user.role !== 'ADMIN') {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="admin-books-page">

            <div className="admin-books-header">
                <span className="admin-books-label">
                    BOOK CLUB · ADMINISTRATION
                </span>

                <h1>Book Management</h1>

                <p>
                    View, edit and manage all books published
                    on the Book Club platform.
                </p>
            </div>

            <div className="admin-books-summary">
                <div className="admin-books-summary-icon">
                    <BookOpen size={25} />
                </div>

                <div>
                    <span>Total Published Books</span>
                    <strong>{books.length}</strong>
                </div>
            </div>

            <div className="admin-books-content">

                <div className="admin-books-toolbar">
                    <div>
                        <h2>Published Books</h2>
                        <p>Manage all books in your community.</p>
                    </div>

                    <button
                        className="admin-books-refresh"
                        onClick={fetchBooks}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>

                <div className="admin-books-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search by title, author or genre..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                {error && (
                    <div className="admin-books-error">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {success && (
                    <p className="admin-books-success">{success}</p>
                )}

                {loading ? (
                    <p className="admin-books-loading">
                        Loading books...
                    </p>
                ) : filteredBooks.length === 0 ? (
                    <div className="admin-books-empty">
                        <BookOpen size={35} />
                        <h3>No books found</h3>
                        <p>Try another search or refresh the list.</p>
                    </div>
                ) : (
                    <div className="admin-books-grid">
                        {filteredBooks.map(book => (
                            <article
                                className="admin-book-card"
                                key={book.id}
                            >
                                {book.coverUrl ? (
                                    <img
                                        src={book.coverUrl}
                                        alt={book.title}
                                        className="admin-book-cover"
                                    />
                                ) : (
                                    <div className="admin-book-cover-placeholder">
                                        <BookOpen size={35} />
                                    </div>
                                )}

                                <div className="admin-book-info">
                                    <h3>{book.title}</h3>

                                    <p className="admin-book-author">
                                        By {book.author || 'Unknown author'}
                                    </p>

                                    <span className="admin-book-genre">
                                        {book.genre || 'Uncategorized'}
                                    </span>

                                    <p className="admin-book-reading-time">
                                        {book.readingTime || 'Reading time not specified'}
                                    </p>

                                    <div className="admin-book-actions">
                                        <button
                                            className="admin-book-edit"
                                            onClick={() => openEditModal(book)}
                                        >
                                            <Edit size={15} />
                                            Edit
                                        </button>

                                        <button
                                            className="admin-book-delete"
                                            onClick={() => deleteBook(book)}
                                            disabled={deletingId === book.id}
                                        >
                                            <Trash2 size={15} />
                                            {deletingId === book.id
                                                ? 'Deleting...'
                                                : 'Delete'}
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                {!loading && (
                    <p className="admin-books-count">
                        Showing {filteredBooks.length} of {books.length} books
                    </p>
                )}
            </div>

            {selectedBook && (
                <div
                    className="admin-book-modal-overlay"
                    onClick={closeEditModal}
                >
                    <div
                        className="admin-book-modal"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="admin-book-modal-header">
                            <div>
                                <span>BOOK MANAGEMENT</span>
                                <h2>Edit Book</h2>
                            </div>

                            <button
                                type="button"
                                onClick={closeEditModal}
                                disabled={actionLoading}
                                aria-label="Close"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={saveBook}>
                            <label>Book Title *</label>
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                required
                            />

                            <label>Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={4}
                            />

                            <label>Genre</label>
                            <input
                                name="genre"
                                value={form.genre}
                                onChange={handleChange}
                            />

                            <label>Cover Image URL</label>
                            <input
                                name="coverUrl"
                                type="url"
                                value={form.coverUrl}
                                onChange={handleChange}
                            />

                            <label>Reading Time</label>
                            <input
                                name="readingTime"
                                value={form.readingTime}
                                onChange={handleChange}
                            />

                            <div className="admin-book-modal-actions">
                                <button
                                    type="button"
                                    className="admin-book-cancel"
                                    onClick={closeEditModal}
                                    disabled={actionLoading}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="admin-book-save"
                                    disabled={actionLoading}
                                >
                                    <Save size={16} />
                                    {actionLoading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default AdminBooks;
