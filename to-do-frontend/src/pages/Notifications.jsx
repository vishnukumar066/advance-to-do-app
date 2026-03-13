import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getNotifications,
  markOneAsRead,
  deleteNotification,
} from "../features/notification/notificationSlice";
import Card from "../components/ui/Card";
import Loader from "../components/ui/Loader";
import { Trash2, CheckCircle } from "lucide-react";

export default function Notifications() {
  const dispatch = useDispatch();
  const { notifications, loading } = useSelector((state) => state.notification);

  useEffect(() => {
    dispatch(getNotifications());
  }, [dispatch]);

  const handleMarkAsRead = (notificationId) => {
    dispatch(markOneAsRead(notificationId));
  };

  const handleDelete = (notificationId) => {
    dispatch(deleteNotification(notificationId));
  };

  if (loading) return <Loader />;

  // Safety check: ensure notifications is an array
  const notificationList = Array.isArray(notifications) ? notifications : [];

  return (
    <div className="min-h-screen bg-slate-300">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-blue-950 mb-8">Notifications</h1>

        {notificationList.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-stone-400">No notifications yet</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {notificationList.map((notification) => (
              <Card
                key={notification._id}
                className={`p-4 flex justify-between items-start hover:shadow-lg transition ${!notification.isRead ? "bg-rose-400/5" : ""}`}
              >
                <div className="flex-1">
                  <p
                    className={`font-semibold text-gray-900 ${!notification.isRead ? "font-bold" : ""}`}
                  >
                    {notification.title}
                  </p>
                  <p className="text-stone-400 text-sm mt-1">
                    {notification.message}
                  </p>
                  <p className="text-stone-400 text-xs mt-2">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {!notification.isRead && (
                    <button
                      onClick={() => handleMarkAsRead(notification._id)}
                      className="text-rose-400 hover:bg-rose-400/10 p-2 rounded-lg"
                      title="Mark as read"
                    >
                      <CheckCircle size={20} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(notification._id)}
                    className="text-stone-400 hover:text-rose-400 p-2 rounded-lg"
                    title="Delete notification"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
