import React, { useState, useMemo } from 'react';
import { Mail, Bell, CheckCircle, Trash2, X } from 'lucide-react';

// --- TYPE DEFINITIONS ---

interface Notification {
  id: number;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'update' | 'info';
}

// --- MOCK DATA ---

const initialNotifications: Notification[] = [
  { id: 1, message: 'Your event "Campus Fest 2024" has been approved and is live.', timestamp: '5 minutes ago', read: false, type: 'update' },
  { id: 2, message: 'Welcome to CampusEvent Hub! Explore events near you.', timestamp: '2 hours ago', read: false, type: 'info' },
  { id: 3, message: 'A new comment was posted on your event details.', timestamp: 'Yesterday', read: false, type: 'update' },
  { id: 4, message: 'Your profile picture upload failed due to file size limits.', timestamp: '2 days ago', read: true, type: 'info' },
  { id: 5, message: 'System maintenance is scheduled for Sunday at 2 AM.', timestamp: '3 days ago', read: true, type: 'info' },
];

// --- HELPER COMPONENT: Notification Item ---

interface NotificationItemProps {
  notification: Notification;
  onDismiss: (id: number) => void;
  onToggleRead: (id: number) => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onDismiss, onToggleRead }) => {
  const isUnread = !notification.read;

  return (
    <div
      className={`
        flex items-start p-4 mb-3 rounded-xl transition duration-200 ease-in-out border
        ${isUnread
          ? 'bg-blue-50/70 border-blue-200 shadow-md hover:bg-blue-100'
          : 'bg-white border-gray-100 hover:bg-gray-50'
        }
      `}
    >
      {/* Icon */}
      <div className="flex-shrink-0 mr-3 mt-1">
        <div className={`p-2 rounded-full ${notification.type === 'update' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
          <CheckCircle className="w-4 h-4" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-grow min-w-0">
        <p className={`text-sm leading-snug ${isUnread ? 'font-semibold text-gray-900' : 'text-gray-600'}`}>
          {notification.message}
        </p>
        <p className="text-xs text-gray-400 mt-1">{notification.timestamp}</p>
      </div>

      {/* Actions */}
      <div className="flex-shrink-0 ml-4 flex space-x-1">
        {/* Toggle Read Button */}
        <button
          onClick={(e) => { e.stopPropagation(); onToggleRead(notification.id); }}
          className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-100 rounded-full transition duration-150"
          title={isUnread ? "Mark as Read" : "Mark as Unread"}
        >
          <Mail className="w-4 h-4" />
        </button>

        {/* Dismiss Button */}
        <button
          onClick={(e) => { e.stopPropagation(); onDismiss(notification.id); }}
          className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-100 rounded-full transition duration-150"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};


// --- MAIN PAGE COMPONENT ---

const NotificationPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);

  // Computed value for unread count
  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);

  // Function to dismiss a single notification
  const dismissNotification = (id: number) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Function to mark all unread notifications as read
  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(n => (n.read === false ? { ...n, read: true } : n))
    );
  };

  // Function to toggle the read status of a notification
  const toggleReadStatus = (id: number) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: !n.read } : n))
    );
  };

  // Function to clear all notifications
  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-inter">
      <div className="max-w-3xl mx-auto bg-white p-6 md:p-10 rounded-3xl shadow-2xl">
        
        {/* Header Section */}
        <header className="mb-8">
          <div className="flex items-center justify-between border-b pb-4">
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center">
              <Bell className="w-7 h-7 text-blue-600 mr-3" />
              Notifications
            </h1>
            <span className="px-3 py-1 bg-blue-500 text-white text-sm font-bold rounded-full">
              {unreadCount} Unread
            </span>
          </div>
          
          {/* Actions Bar */}
          <div className="flex justify-start gap-4 mt-4">
            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className={`
                flex items-center px-4 py-2 text-sm font-medium rounded-full transition duration-150
                ${unreadCount === 0
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }
              `}
              title="Mark all notifications as read"
            >
              <Mail className="w-4 h-4 mr-2" />
              Mark All Read
            </button>
            <button
              onClick={clearAllNotifications}
              disabled={notifications.length === 0}
              className={`
                flex items-center px-4 py-2 text-sm font-medium rounded-full transition duration-150
                ${notifications.length === 0
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-red-50 text-red-700 hover:bg-red-100'
                }
              `}
              title="Delete all notifications"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All
            </button>
          </div>
        </header>

        {/* Notification List Body */}
        <section>
          {notifications.length > 0 ? (
            notifications.map(n => (
              <NotificationItem
                key={n.id}
                notification={n}
                onDismiss={dismissNotification}
                onToggleRead={toggleReadStatus}
              />
            ))
          ) : (
            <div className="text-center p-12 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-500" />
              <h2 className="text-xl font-semibold text-gray-700">You're all set!</h2>
              <p className="text-gray-500 mt-2">No new notifications to show.</p>
            </div>
          )}
        </section>

      </div>
    </div>
  );
};

export default NotificationPage;
