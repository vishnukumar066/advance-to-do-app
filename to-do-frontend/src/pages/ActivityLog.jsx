import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  getMyActivity,
  getWorkspaceActivity,
} from "../features/activity/activitySlice";
import Card from "../components/ui/Card";
import Loader from "../components/ui/Loader";
import { Activity } from "lucide-react";

const ACTIVITY_ICONS = {
  created: "✨",
  updated: "✏️",
  deleted: "🗑️",
  assigned: "👤",
  moved: "➡️",
  commented: "💬",
};

export default function ActivityLog() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { logs, loading } = useSelector((state) => state.activity);
  const { workspaces } = useSelector((state) => state.workspace);

  const workspaceId = searchParams.get("workspaceId");
  const workspace = workspaces.find((w) => w._id === workspaceId);

  useEffect(() => {
    if (workspaceId) {
      console.log("🔄 Fetching workspace activity:", workspaceId);
      dispatch(getWorkspaceActivity(workspaceId));
    } else {
      console.log("🔄 Fetching my activity");
      dispatch(getMyActivity());
    }
  }, [dispatch, workspaceId]);

  if (loading) return <Loader />;

  // Safety check: ensure logs is an array
  const logList = Array.isArray(logs) ? logs : [];

  return (
    <div className="min-h-screen bg-slate-300">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-blue-950 mb-2 flex items-center gap-3">
          <Activity size={32} />
          {workspaceId && workspace
            ? `${workspace.name} Activity`
            : "My Activity"}
        </h1>
        {workspaceId && workspace && (
          <p className="text-stone-400 mb-8">
            Activity log for workspace: {workspace.name}
          </p>
        )}

        {logList.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-stone-400">No activity yet</p>
          </Card>
        ) : (
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-linear-to-b from-accent to-primary/30"></div>

            <div className="space-y-6">
              {logList.map((activity, index) => (
                <div key={activity._id || index} className="relative">
                  <div className="absolute left-0 top-2 w-12 h-12 bg-white border-2 border-rose-400 rounded-full flex items-center justify-center text-lg font-bold">
                    {ACTIVITY_ICONS[activity.action] || "📝"}
                  </div>
                  <Card className="ml-16 p-4">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-semibold text-gray-900 capitalize">
                        {activity.action} {activity.entityType}
                      </p>
                      <span className="text-xs text-stone-400">
                        {new Date(activity.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-stone-400 text-sm mb-1">
                      By {activity.user?.name || "Unknown User"}
                    </p>
                    {activity.description && (
                      <p className="text-stone-400 text-sm">
                        {activity.description}
                      </p>
                    )}
                    {activity.changes && (
                      <div className="mt-2 pt-2 border-t border-gray-300/20">
                        <p className="text-xs text-stone-400 mb-1">Changes:</p>
                        <div className="text-xs bg-blue-950/5 p-2 rounded font-mono overflow-auto max-h-32">
                          {JSON.stringify(activity.changes, null, 2)}
                        </div>
                      </div>
                    )}
                  </Card>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
