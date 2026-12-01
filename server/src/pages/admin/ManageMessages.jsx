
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
  Send,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const ManageMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadMessages = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await api.get('/contact', {
        params: {
          status: filter,
          page,
          limit: 10,
        },
      });

      setMessages(response.data.data || []);
      setUnreadCount(response.data.unreadCount || 0);
      setTotal(response.data.pagination?.total || 0);
      setTotalPages(response.data.pagination?.totalPages || 1);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to load messages.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filter, page]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const changeFilter = (value) => {
    setFilter(value);
    setPage(1);
    setSelectedMessage(null);
  };

  const handleStatusChange = async (message) => {
    const nextStatus =
      message.status === 'unread' ? 'read' : 'unread';

    try {
      setUpdatingId(message._id);

      await api.patch(`/contact/${message._id}`, {
        status: nextStatus,
      });

      toast.success(
        nextStatus === 'read'
          ? 'Message marked as read.'
          : 'Message marked as unread.'
      );

      if (selectedMessage?._id === message._id) {
        setSelectedMessage((current) => ({
          ...current,
          status: nextStatus,
        }));
      }

      await loadMessages(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to update message.'
      );
    } finally {
      setUpdatingId(null);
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

      setSelectedMessage(null);
      toast.success('Message deleted successfully.');

      if (messages.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadMessages(true);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Unable to delete message.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const openMessage = (message) => {
    setSelectedMessage(message);

    if (message.status === 'unread') {
      handleStatusChange(message);
    }
  };

  const formatDate = (date) =>
    new Date(date).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

  const getEmailStatus = (status) => {
    const styles = {
      sent: 'bg-green-50 text-green-700',
      failed: 'bg-red-50 text-red-700',
      pending: 'bg-amber-50 text-amber-700',
    };

    return styles[status] || 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <Inbox size={16} />
            <span>Management / Messages</span>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Contact Messages
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Review and manage messages submitted through your portfolio.
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadMessages(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? 'animate-spin' : ''}
          />
          Refresh
        </button>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Messages in current view', value: total, icon: Mail },
          { label: 'Unread Messages', value: unreadCount, icon: MailOpen },
          {
            label: 'Read Messages',
            value: Math.max(total - unreadCount, 0),
            icon: Eye,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{item.label}</p>
                <Icon size={19} className="text-gray-400" />
              </div>

              <p className="mt-3 text-2xl font-bold text-gray-900">
                {loading ? '—' : item.value}
              </p>
            </div>
          );
        })}
      </section>

      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'All messages', value: 'all' },
            { label: 'Unread', value: 'unread' },
            { label: 'Read', value: 'read' },
          ].map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => changeFilter(item.value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                filter === item.value
                  ? 'bg-gray-900 text-white'
                  : 'border border-gray-300 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {item.label}
              {item.value === 'unread' && unreadCount > 0 && (
                <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 text-xs">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>

        <p className="text-sm text-gray-500">
          {total} message(s)
        </p>
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {loading ? (
          <div className="flex justify-center py-20">
            <LoaderCircle size={28} className="animate-spin text-gray-500" />
          </div>
        ) : messages.length === 0 ? (
          <div className="px-6 py-20 text-center">
            <Inbox size={38} className="mx-auto text-gray-300" />
            <h2 className="mt-4 font-semibold text-gray-900">
              No messages found
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Messages submitted through your contact form will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {messages.map((message) => (
              <article
                key={message._id}
                className={`flex flex-col gap-4 p-5 transition hover:bg-gray-50 sm:flex-row sm:items-center ${
                  message.status === 'unread' ? 'bg-blue-50/30' : ''
                }`}
              >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <div
                    className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      message.status === 'unread'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {message.status === 'unread' ? (
                      <Mail size={18} />
                    ) : (
                      <MailOpen size={18} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-semibold text-gray-900">
                        {message.name}
                      </h3>

                      {message.status === 'unread' && (
                        <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                          Unread
                        </span>
                      )}
                    </div>

                    <p className="mt-0.5 truncate text-sm text-gray-500">
                      {message.email}
                    </p>

                    <p className="mt-2 truncate text-sm font-medium text-gray-800">
                      {message.subject}
                    </p>

                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                      {message.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Clock size={13} />
                        {formatDate(message.createdAt)}
                      </span>

                      <span
                        className={`rounded-full px-2 py-1 font-medium ${getEmailStatus(message.emailStatus)}`}
                      >
                        Email: {message.emailStatus || 'unknown'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => openMessage(message)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-white"
                  >
                    <Eye size={14} />
                    View
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusChange(message)}
                    disabled={updatingId === message._id}
                    aria-label={
                      message.status === 'unread'
                        ? 'Mark as read'
                        : 'Mark as unread'
                    }
                    className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-white disabled:opacity-50"
                  >
                    {updatingId === message._id ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : message.status === 'unread' ? (
                      <MailOpen size={15} />
                    ) : (
                      <Mail size={15} />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(message)}
                    disabled={deletingId === message._id}
                    aria-label="Delete message"
                    className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === message._id ? (
                      <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                      <Trash2 size={15} />
                    )}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && messages.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>

      {selectedMessage && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-gray-200 px-6 py-5">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-gray-900">
                  Message Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Received {formatDate(selectedMessage.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                aria-label="Close message details"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 overflow-y-auto p-6">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  From
                </p>
                <p className="mt-1 font-semibold text-gray-900">
                  {selectedMessage.name}
                </p>
                <a
                  href={`mailto:${selectedMessage.email}`}
                  className="mt-1 inline-block text-sm text-blue-700 hover:underline"
                >
                  {selectedMessage.email}
                </a>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Subject
                </p>
                <p className="mt-1 font-medium text-gray-900">
                  {selectedMessage.subject}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                  Message
                </p>
                <p className="mt-2 whitespace-pre-wrap break-words rounded-lg bg-gray-50 p-4 text-sm leading-7 text-gray-700">
                  {selectedMessage.message}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${getEmailStatus(selectedMessage.emailStatus)}`}
                >
                  Email notification: {selectedMessage.emailStatus || 'unknown'}
                </span>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                  {selectedMessage.status}
                </span>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-gray-200 px-6 py-4 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => handleDelete(selectedMessage)}
                disabled={deletingId === selectedMessage._id}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 size={16} />
                Delete
              </button>

              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setSelectedMessage(null)}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>

                <a
                  href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject}`)}`}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                >
                  <Send size={15} />
                  Reply by Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageMessages;
