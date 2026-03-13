import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getUserWorkspaces,
  setCurrentWorkspace,
  getBoardCountByWorkspace,
} from "../features/workspace/workspaceSlice";
import { useNavigate } from "react-router-dom";
import Loader from "../components/ui/Loader";
import CreateWorkspaceModal from "../components/workspace/CreateWorkspaceModal";
import { Plus, Users, BookOpen, Search, LayoutGrid } from "lucide-react";

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { workspaces, loading, error, workspaceBoardCounts } = useSelector(
    (state) => state.workspace,
  );

  const { user } = useSelector((state) => state.auth);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  /* ================= FETCH WORKSPACES ================= */
  useEffect(() => {
    dispatch(getUserWorkspaces());
  }, [dispatch]);

  /* ================= FETCH BOARD COUNTS AFTER WORKSPACES LOAD ================= */
  useEffect(() => {
    if (Array.isArray(workspaces) && workspaces.length > 0) {
      const ids = workspaces.map((w) => w._id).filter(Boolean);

      if (ids.length > 0) {
        console.log("📊 Fetching board counts for workspace IDs:", ids);
        dispatch(getBoardCountByWorkspace(ids));
      }
    }
  }, [workspaces, dispatch]);

  /* ================= NORMALIZE WORKSPACES ================= */
  const workspaceList = useMemo(() => {
    if (!Array.isArray(workspaces) || !user?._id) return [];

    return workspaces.map((w) => {
      // Find current user's role from members array
      const userMember = Array.isArray(w.members)
        ? w.members.find((m) => {
            const mUserId = typeof m.user === "object" ? m.user?._id : m.user;
            return mUserId === user._id;
          })
        : null;

      const userRole = userMember?.role || "member";

      return {
        ...w,
        role: userRole.toLowerCase(), // normalize role
        members: Array.isArray(w.members)
          ? w.members.map((m) => ({
              ...m,
              user: typeof m.user === "object" ? m.user : { _id: m.user },
            }))
          : [],
      };
    });
  }, [workspaces, user?._id]);

  /* ================= FILTER LOGIC ================= */
  const filteredWorkspaces = useMemo(() => {
    return workspaceList.filter((workspace) => {
      const name = workspace.name || "";

      const matchesSearch = name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesRole =
        roleFilter === "all" || workspace.role === roleFilter.toLowerCase();

      return matchesSearch && matchesRole;
    });
  }, [workspaceList, searchTerm, roleFilter]);

  /* ================= STATS (ACCURATE) ================= */
  const stats = useMemo(() => {
    let owned = 0;
    let member = 0;

    workspaceList.forEach((w) => {
      if (w.role === "owner") owned++;
      else member++;
    });

    return {
      total: workspaceList.length,
      owned,
      member,
    };
  }, [workspaceList]);

  /* ================= HANDLERS ================= */
  const handleWorkspaceClick = (workspace) => {
    if (!workspace?._id) return;

    dispatch(setCurrentWorkspace(workspace));
    navigate(`/workspace/${workspace._id}`);
  };

  const handleRetry = async () => {
    const res = await dispatch(getUserWorkspaces());
    const workspaceData = res?.payload || [];

    if (Array.isArray(workspaceData) && workspaceData.length > 0) {
      const ids = workspaceData.map((w) => w._id).filter(Boolean);
      dispatch(getBoardCountByWorkspace(ids));
    }
  };

  /* ================= LOADING ================= */
  if (loading && workspaceList.length === 0) {
    return <Loader />;
  }

  /* ================= ERROR UI ================= */
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white border rounded-2xl shadow-md p-8 text-center">
          <p className="text-red-500 font-medium mb-4">Error: {error}</p>
          <button
            onClick={handleRetry}
            className="px-4 py-2 bg-rose-500 text-white rounded-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-slate-900">
            Welcome back, {user?.name || "User"} 👋
          </h1>
          <p className="text-slate-500 mt-2">
            Manage your workspaces, boards and team collaboration
          </p>
        </div>

        {/* STATS SECTION (FIXED) */}
        <div className="grid md:grid-cols-3 gap-6 mb-10">
          <StatCard title="Total Workspaces" value={stats.total} />
          <StatCard title="Owned by You" value={stats.owned} />
          <StatCard title="Member In" value={stats.member} />
        </div>

        {/* CONTROLS */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <h2 className="text-2xl font-semibold text-slate-900 flex items-center gap-2">
            <LayoutGrid size={22} />
            Your Workspaces
          </h2>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            {/* Search */}
            <div className="relative w-full sm:w-64">
              <Search
                size={16}
                className="absolute left-3 top-2.5 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search workspace..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
              />
            </div>

            {/* Role Filter (FIXED LOWERCASE MATCH) */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 border rounded-lg focus:ring-2 focus:ring-rose-500 outline-none"
            >
              <option value="all">All Roles</option>
              <option value="owner">Owner</option>
              <option value="admin">Admin</option>
              <option value="member">Member</option>
            </select>

            {/* Create Button */}
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-5 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-lg font-medium shadow"
            >
              <Plus size={18} />
              New Workspace
            </button>
          </div>
        </div>

        {/* EMPTY STATE */}
        {filteredWorkspaces.length === 0 ? (
          <div className="bg-white border rounded-2xl shadow-sm p-12 text-center">
            <p className="text-slate-500 mb-6 text-lg">
              No matching workspaces found.
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="px-6 py-2 bg-rose-500 text-white rounded-lg"
            >
              Create Workspace
            </button>
          </div>
        ) : (
          /* WORKSPACE GRID */
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkspaces.map((workspace) => (
              <div
                key={workspace._id}
                onClick={() => handleWorkspaceClick(workspace)}
                className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition cursor-pointer"
              >
                <h3 className="text-lg font-bold text-slate-900 mb-2 truncate">
                  {workspace.name}
                </h3>

                <p className="text-slate-500 text-sm mb-6 line-clamp-2">
                  {workspace.description || "No description provided"}
                </p>

                <div className="flex items-center justify-between text-sm">
                  {/* MEMBERS COUNT FIXED */}
                  <span className="flex items-center gap-1 text-slate-500">
                    <Users size={15} />
                    {workspace.members.length}
                  </span>

                  {/* BOARD COUNT FIXED */}
                  <span className="flex items-center gap-1 text-slate-500">
                    Board <span> </span>
                    {workspaceBoardCounts?.[String(workspace._id)] ??
                      workspaceBoardCounts?.[workspace._id] ??
                      0}
                  </span>

                  {/* ROLE BADGE FIXED */}
                  <span className="bg-rose-100 text-rose-600 px-3 py-1 rounded-md text-xs font-semibold capitalize">
                    {workspace.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {showCreateModal && (
          <CreateWorkspaceModal
            isOpen={showCreateModal}
            onClose={() => setShowCreateModal(false)}
          />
        )}
      </div>
    </div>
  );
}

/* Stat Card */
function StatCard({ title, value }) {
  return (
    <div className="bg-white border rounded-xl p-6 shadow-sm">
      <p className="text-slate-500 text-sm mb-2">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
    </div>
  );
}
