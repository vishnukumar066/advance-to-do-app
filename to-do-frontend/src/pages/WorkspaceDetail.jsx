import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import {
  getBoardsByWorkspace,
  createBoard,
  getTasksCountByBoard,
} from "../features/board/boardSlice";
import {
  getSingleWorkspace,
  updateWorkspace,
  deleteWorkspace,
  updateMemberRole,
} from "../features/workspace/workspaceSlice";
import { inviteMember } from "../features/invitation/invitationSlice";
import {
  Settings,
  Trash2,
  X,
  Users,
  BookOpen,
  Shield,
  Plus,
  Activity,
} from "lucide-react";

/* ================= MAIN COMPONENT ================= */

export default function WorkspaceDetail() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentWorkspace, loading: workspaceLoading } = useSelector(
    (state) => state.workspace,
  );

  const {
    boards,
    loading: boardsLoading,
    boardTaskCounts,
  } = useSelector((state) => state.board);

  const boardList = useMemo(
    () => (Array.isArray(boards) ? boards : []),
    [boards],
  );

  const memberCount = currentWorkspace?.members?.length || 0;

  const currentUserEmail = useSelector((state) => state.auth.user?.email);

  const currentUserRole =
    currentWorkspace?.members?.find((m) => m.user?.email === currentUserEmail)
      ?.role || "member";

  /* ================= STATE ================= */

  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showMemberRoleModal, setShowMemberRoleModal] = useState(false);

  const [updateFormData, setUpdateFormData] = useState({
    name: "",
    description: "",
  });

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("member");

  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedRole, setSelectedRole] = useState("member");

  const [newBoard, setNewBoard] = useState({
    name: "",
    description: "",
    color: "#F87060",
  });

  /* ================= FETCH DATA ================= */

  useEffect(() => {
    if (!workspaceId) return;

    const fetchData = async () => {
      await dispatch(getSingleWorkspace(workspaceId));

      const res = await dispatch(getBoardsByWorkspace(workspaceId));
      const boardsData = res?.payload || [];

      if (Array.isArray(boardsData)) {
        dispatch(getTasksCountByBoard(boardsData.map((b) => b._id)));
      }
    };

    fetchData();
  }, [dispatch, workspaceId]);

  /* ================= HANDLERS ================= */

  const refetchBoardsAndCounts = async () => {
    const res = await dispatch(getBoardsByWorkspace(workspaceId));
    const boardsData = res?.payload || [];
    if (Array.isArray(boardsData)) {
      dispatch(getTasksCountByBoard(boardsData.map((b) => b._id)));
    }
  };

  const handleCreateBoard = async () => {
    if (!newBoard.name.trim()) return;

    await dispatch(createBoard({ workspaceId, data: newBoard })).unwrap();
    setShowCreateModal(false);
    setNewBoard({ name: "", description: "", color: "#F87060" });
    refetchBoardsAndCounts();
  };

  const handleUpdateWorkspace = async () => {
    if (!updateFormData.name.trim()) return;

    await dispatch(
      updateWorkspace({ id: workspaceId, data: updateFormData }),
    ).unwrap();

    setShowUpdateModal(false);
    dispatch(getSingleWorkspace(workspaceId));
  };

  const handleDeleteWorkspace = async () => {
    if (!window.confirm("Are you sure you want to delete this workspace?"))
      return;

    await dispatch(deleteWorkspace(workspaceId)).unwrap();
    navigate("/dashboard");
  };

  const handleInviteMember = async () => {
    if (!inviteEmail.trim()) return;

    await dispatch(
      inviteMember({
        workspaceId,
        data: { email: inviteEmail, role: inviteRole },
      }),
    ).unwrap();

    setInviteEmail("");
    setInviteRole("member");
    setShowInviteModal(false);
    dispatch(getSingleWorkspace(workspaceId));
  };

  const handleUpdateMemberRole = async () => {
    if (!selectedMember) return;

    await dispatch(
      updateMemberRole({
        workspaceId,
        memberId: selectedMember._id,
        data: { role: selectedRole },
      }),
    ).unwrap();

    setShowMemberRoleModal(false);
    dispatch(getSingleWorkspace(workspaceId));
  };

  const handleActivityLog = () => {
    navigate(`/activity-log?workspaceId=${workspaceId}`);
  };

  /* ================= LOADING ================= */

  if (workspaceLoading || boardsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="h-12 w-12 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* HEADER */}
        <div className="flex flex-col lg:flex-row lg:justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
              {currentWorkspace?.name}
            </h1>
            <p className="text-slate-500 mt-2">
              {currentWorkspace?.description}
            </p>

            <div className="flex gap-6 mt-6 flex-wrap">
              <Stat
                icon={<Users size={18} />}
                label="Members"
                value={memberCount}
              />
              <Stat
                icon={<BookOpen size={18} />}
                label="Boards"
                value={boardList.length}
              />
              <Stat
                icon={<Shield size={18} />}
                label="Your Role"
                value={currentUserRole}
              />
            </div>
          </div>

          {/* COMMAND CENTER */}
          <div className="relative">
            <button
              onClick={() => setShowWorkspaceMenu(!showWorkspaceMenu)}
              className="flex items-center gap-2 bg-slate-900 text-white px-5 py-3 rounded-xl shadow hover:bg-slate-800"
            >
              <Shield size={18} />
              Workspace Control
            </button>

            {showWorkspaceMenu && (
              <div className="absolute right-0 mt-3 w-64 bg-white border rounded-2xl shadow-xl z-50">
                <MenuItem
                  icon={<BookOpen size={18} />}
                  text="Details"
                  onClick={() => setShowDetailsModal(true)}
                />
                <MenuItem
                  icon={<Settings size={18} />}
                  text="Update Workspace"
                  onClick={() => {
                    setUpdateFormData({
                      name: currentWorkspace?.name || "",
                      description: currentWorkspace?.description || "",
                    });
                    setShowUpdateModal(true);
                  }}
                />
                <MenuItem
                  icon={<Users size={18} />}
                  text="Invite Member"
                  onClick={() => setShowInviteModal(true)}
                />
                <MenuItem
                  icon={<Shield size={18} />}
                  text="Manage Roles"
                  onClick={() => setShowMemberRoleModal(true)}
                />
                <MenuItem
                  icon={<Activity size={18} />}
                  text="Activity Log"
                  onClick={handleActivityLog}
                />
                <MenuItem
                  danger
                  icon={<Trash2 size={18} />}
                  text="Delete Workspace"
                  onClick={handleDeleteWorkspace}
                />
              </div>
            )}
          </div>
        </div>

        {/* BOARDS SECTION */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Boards</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 bg-rose-500 text-white px-4 py-2 rounded-xl hover:bg-rose-600"
          >
            <Plus size={18} />
            New Board
          </button>
        </div>

        {boardList.length === 0 ? (
          <div className="bg-white border rounded-2xl p-12 text-center">
            <p className="text-slate-500 mb-4">No boards yet.</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-slate-900 text-white px-4 py-2 rounded-lg"
            >
              Create Board
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {boardList.map((board) => (
              <div
                key={board._id}
                onClick={() => navigate(`/board/${board._id}`)}
                className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-xl transition cursor-pointer"
                style={{ borderTop: `4px solid ${board.color}` }}
              >
                <h3 className="font-bold mb-2">{board.name}</h3>
                <p className="text-sm text-slate-500 mb-4">
                  {board.description}
                </p>
                <span className="text-xs text-slate-400">
                  {boardTaskCounts?.[board._id] ?? 0} Tasks
                </span>
              </div>
            ))}
          </div>
        )}

        {/* ALL MODALS BELOW (CREATE, UPDATE, INVITE, ROLE, DETAILS) */}
        {showCreateModal && (
          <Modal title="Create Board" onClose={() => setShowCreateModal(false)}>
            <input
              className="input"
              placeholder="Board Name"
              value={newBoard.name}
              onChange={(e) =>
                setNewBoard({ ...newBoard, name: e.target.value })
              }
            />
            <textarea
              className="input mt-3"
              rows="3"
              placeholder="Description"
              value={newBoard.description}
              onChange={(e) =>
                setNewBoard({ ...newBoard, description: e.target.value })
              }
            />
            <button onClick={handleCreateBoard} className="btn-primary mt-4">
              Create
            </button>
          </Modal>
        )}

        {showInviteModal && (
          <Modal
            title="Invite Member"
            onClose={() => setShowInviteModal(false)}
          >
            <input
              className="input"
              placeholder="Email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
            <select
              className="input mt-3"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
              <option value="viewer">Viewer</option>
            </select>
            <button onClick={handleInviteMember} className="btn-primary mt-4">
              Invite
            </button>
          </Modal>
        )}

        {showMemberRoleModal && (
          <Modal
            title="Update Member Role"
            onClose={() => setShowMemberRoleModal(false)}
          >
            <select
              className="input"
              onChange={(e) => {
                const member = currentWorkspace?.members?.find(
                  (m) => m.user?._id === e.target.value,
                );
                setSelectedMember(member?.user);
                setSelectedRole(member?.role);
              }}
            >
              <option>Select Member</option>
              {currentWorkspace?.members?.map((m) => (
                <option key={m.user._id} value={m.user._id}>
                  {m.user.name}
                </option>
              ))}
            </select>
            <select
              className="input mt-3"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
              <option value="viewer">Viewer</option>
            </select>
            <button
              onClick={handleUpdateMemberRole}
              className="btn-primary mt-4"
            >
              Update Role
            </button>
          </Modal>
        )}
      </div>
    </div>
  );
}

/* ================= REUSABLE UI ================= */

function Stat({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 bg-white border px-4 py-3 rounded-xl shadow-sm">
      <div className="text-rose-500">{icon}</div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="font-bold text-slate-900 capitalize">{value}</p>
      </div>
    </div>
  );
}

function MenuItem({ icon, text, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3 flex items-center gap-3 ${
        danger ? "text-red-600 hover:bg-red-50" : "hover:bg-slate-100"
      }`}
    >
      {icon}
      {text}
    </button>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{title}</h2>
          <button onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
