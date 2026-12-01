import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationService } from '../../services/index.ts';

export const NotificationsView: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [filterType, setFilterType] = useState<string>('ALL');

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      const data = await notificationService.getNotifications();
      setNotifications(data || []);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  }

  const handleNavigateToRecord = (notif: any) => {
    const mod = notif.relatedModule?.toUpperCase() || '';
    const recId = notif.relatedRecordId;
    let url = '/dashboard';

    if (mod.includes('KRA')) {
      url = recId ? `/kras/${recId}` : '/kras';
    } else if (mod.includes('GROUP_D') || mod.includes('GROUPD')) {
      url = recId ? `/group-d/${recId}` : '/group-d';
    } else if (mod.includes('ECM') || mod.includes('FACULTY')) {
      url = recId ? `/faculty-ecm/${recId}` : '/faculty-ecm';
    } else if (mod.includes('MATRIX')) {
      url = recId ? `/evaluation-matrix/${recId}` : '/evaluation-matrix';
    } else if (mod.includes('APPEAL') || mod.includes('PIP') || mod.includes('GOVERNANCE')) {
      url = '/governance';
    }

    navigate(url);
  };

  const handleMarkRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      await loadNotifications();
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const unreadList = notifications.filter((n) => !n.isRead);
      await Promise.all(unreadList.map((n) => notificationService.markAsRead(n.id)));
      await loadNotifications();
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  const filteredNotifications = useMemo(() => {
    if (filterType === 'ALL') return notifications;
    if (filterType === 'UNREAD') return notifications.filter((n) => !n.isRead);
    return notifications.filter((n) => n.type === filterType);
  }, [notifications, filterType]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-[#0b1c30]">Notifications & Alerts</h2>
            {unreadCount > 0 && (
              <span className="bg-[#bb0112] text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                {unreadCount} unread
              </span>
            )}
          </div>
          <p className="text-xs text-[#747686]">
            Real-time workflow alerts, statutory action prompts, and approval decisions
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="px-3 py-1.5 rounded-lg border border-[#1d4ed8]/30 bg-[#eff4ff] text-[#1d4ed8] text-xs font-semibold hover:bg-[#dce9ff] transition-all flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-sm">done_all</span>
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 border-b border-[#e5eeff] pb-2 text-xs font-medium">
        <button
          type="button"
          onClick={() => setFilterType('ALL')}
          className={`px-3 py-1 rounded-md transition-colors ${
            filterType === 'ALL'
              ? 'bg-[#1d4ed8] text-white font-bold'
              : 'text-[#434655] hover:bg-[#eff4ff]'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType('UNREAD')}
          className={`px-3 py-1 rounded-md transition-colors ${
            filterType === 'UNREAD'
              ? 'bg-[#1d4ed8] text-white font-bold'
              : 'text-[#434655] hover:bg-[#eff4ff]'
          }`}
        >
          Unread ({unreadCount})
        </button>
        <button
          type="button"
          onClick={() => setFilterType('APPROVAL')}
          className={`px-3 py-1 rounded-md transition-colors ${
            filterType === 'APPROVAL'
              ? 'bg-[#1d4ed8] text-white font-bold'
              : 'text-[#434655] hover:bg-[#eff4ff]'
          }`}
        >
          Approvals
        </button>
        <button
          type="button"
          onClick={() => setFilterType('ACTION_REQUIRED')}
          className={`px-3 py-1 rounded-md transition-colors ${
            filterType === 'ACTION_REQUIRED'
              ? 'bg-[#1d4ed8] text-white font-bold'
              : 'text-[#434655] hover:bg-[#eff4ff]'
          }`}
        >
          Action Required
        </button>
      </div>

      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-xl border border-[#e5eeff] text-xs text-[#747686]">
            No notifications in this category.
          </div>
        ) : (
          filteredNotifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                notif.isRead
                  ? 'bg-white border-[#e5eeff] opacity-80'
                  : 'bg-[#eff4ff] border-[#dce9ff] shadow-sm ring-1 ring-[#1d4ed8]/20'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`material-symbols-outlined text-xl mt-0.5 ${
                    notif.type === 'APPROVAL'
                      ? 'text-emerald-600'
                      : notif.type === 'ACTION_REQUIRED'
                      ? 'text-[#bb0112]'
                      : 'text-[#1d4ed8]'
                  }`}
                >
                  {notif.type === 'APPROVAL'
                    ? 'verified'
                    : notif.type === 'ACTION_REQUIRED'
                    ? 'warning'
                    : 'notifications'}
                </span>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-[#0b1c30]">{notif.title}</h4>
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#1d4ed8]"></span>
                    )}
                  </div>
                  <p className="text-xs text-[#434655]">{notif.message}</p>
                  <div className="flex items-center gap-3 text-[10px] text-[#747686]">
                    <span>{new Date(notif.createdAt).toLocaleString()}</span>
                    <span>•</span>
                    <span className="font-semibold text-[#1d4ed8]">{notif.relatedModule}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {notif.relatedModule && (
                  <button
                    type="button"
                    onClick={() => handleNavigateToRecord(notif)}
                    className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#1d4ed8] hover:bg-[#0037b0] rounded-lg shadow-sm flex items-center gap-1 transition-colors"
                  >
                    <span>View Record</span>
                    <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                  </button>
                )}

                {!notif.isRead && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(notif.id)}
                    className="px-2.5 py-1 text-[11px] font-semibold text-[#1d4ed8] hover:bg-white rounded-lg border border-[#1d4ed8]/30 shadow-sm transition-colors"
                  >
                    Mark as Read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
