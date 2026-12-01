
import { useCallback, useEffect, useState } from 'react';
import {
  Mail,
  MailOpen,
  RefreshCw,
  Trash2,
  Eye,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
  Inbox,
  X,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const formatDate = (date) =>
  new Date(date).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

const ManageMessages = () => {
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');
  const [unreadCount, setUnreadCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadMessages = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      const response = await api.get('/contact', {
        params: {
          status: filter,
          page,
          limit: 10,
        },
      });

      setMessages(response.data.data || []);
      setTotal(response.data.pagination?.total || 0);
      setTotalPages(response.data.pagination?.totalPages || 1);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to load messages.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter, page]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleStatusChange = async (message, status) => {
    try {
      setUpdatingId(message._id);

      const response = await api.patch(`/contact/${message._id}`, {
        status,
      });

      setSelectedMessage(response.data.data);
      toast.success(
        status === 'read' ? 'Message marked as read.' : 'Message marked as unread.'
      );

      await loadMessages(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to update message.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const openMessage = async (message) => {
    setSelectedMessage(message);

    if (message.status === 'unread') {
      await handleStatusChange(message, 'read');
    }
  };

  const handleDelete = async (message) => {
    const confirmed = window.confirm(
      `Delete the message from ${message.name}? This cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(message._id);

      await api.delete(`/contact/${message._id}`);

      if (selectedMessage?._id === message._id) {
        setSelectedMessage(null);
      }

      toast.success('Message deleted.');

      if (messages.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadMessages(true);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to delete message.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleFilterChange = (nextFilter) => {
    setFilter(nextFilter);
    setPage(1);
    setSelectedMessage(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage messages submitted through your portfolio contact form.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadMessages(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <Inbox size={21} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Messages in current view</p>
              <p className="text-2xl font-bold text-gray-900">{total}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-50 p-3 text-amber-600">
              <Mail size={21} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Unread messages</p>
              <p className="text-2xl font-bold text-gray-900">{unreadCount}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {['all', 'unread', 'read'].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => handleFilterChange(item)}
                className={`rounded-lg px-4 py-2 text-sm font-medium capitalize ${
                  filter === item
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <p className="text-sm text-gray-500">
            {total} {total === 1 ? 'message' : 'messages'}
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <LoaderCircle className="animate-spin text-gray-500" size={28} />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <Inbox size={38} className="mb-3 text-gray-300" />
            <h3 className="font-semibold text-gray-800">No messages found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Messages submitted through your contact form will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {messages.map((message) => (
              <div
                key={message._id}
                className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
                  message.status === 'unread' ? 'bg-blue-50/40' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => openMessage(message)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="flex items-center gap-2">
                    {message.status === 'unread' ? (
                      <Mail size={17} className="shrink-0 text-blue-600" />
                    ) : (
                      <MailOpen size={17} className="shrink-0 text-gray-400" />
                    )}
                    <span className="truncate font-semibold text-gray-900">
                      {message.name}
                    </span>
                    {message.status === 'unread' && (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                        New
                      </span>
                    )}
                  </div>

                  <p className="mt-1 truncate text-sm font-medium text-gray-700">
                    {message.subject}
                  </p>
                  <p className="mt-1 truncate text-sm text-gray-500">
                    {message.message}
                  </p>
                  <p className="mt-2 flex items-center gap-1 text-xs text-gray-400">
                    <Clock size={12} />
                    {formatDate(message.createdAt)}
                  </p>
                </button>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openMessage(message)}
                    title="View message"
                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100"
                  >
                    <Eye size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleStatusChange(
                        message,
                        message.status === 'read' ? 'unread' : 'read'
                      )
                    }
                    disabled={updatingId === message._id}
                    title={
                      message.status === 'read'
                        ? 'Mark as unread'
                        : 'Mark as read'
                    }
                    className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
                  >
                    {message.status === 'read' ? (
                      <Mail size={17} />
                    ) : (
                      <MailOpen size={17} />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(message)}
                    disabled={deletingId === message._id}
                    title="Delete message"
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === message._id ? (
                      <LoaderCircle size={17} className="animate-spin" />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1}
                className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages}
                className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Message details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Received {formatDate(selectedMessage.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close message"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  From
                </p>
                <p className="mt-1 font-medium text-gray-900">
                  {selectedMessage.name}
                </p>
                <a
                  href={`mailto:${selectedMessage.email}`}
                  className="text-sm text-blue-600 hover:underline"
                >
                  {selectedMessage.email}
                </a>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Subject
                </p>
                <p className="mt-1 font-medium text-gray-900">
                  {selectedMessage.subject}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Message
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
                  {selectedMessage.message}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-gray-200 pt-4 text-sm">
                <span className="text-gray-500">Email notification:</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    selectedMessage.emailStatus === 'sent'
                      ? 'bg-green-100 text-green-700'
                      : selectedMessage.emailStatus === 'failed'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {selectedMessage.emailStatus || 'pending'}
                </span>
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 pt-4">
                <button
                  type="button"
                  onClick={() => handleDelete(selectedMessage)}
                  disabled={deletingId === selectedMessage._id}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 size={16} />
                  Delete
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMessage(null)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageMessages;
