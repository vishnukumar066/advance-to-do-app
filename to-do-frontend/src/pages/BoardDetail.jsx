import { useEffect, useState, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import {
  getSingleBoard,
  updateBoard,
  deleteBoard,
} from "../features/board/boardSlice";
import {
  getTasksByBoard,
  createTask,
  updateTask,
  moveTask,
  deleteTask,
  assignTask,
  removeAssignee,
} from "../features/task/taskSlice";
import { getSingleWorkspace } from "../features/workspace/workspaceSlice";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Loader from "../components/ui/Loader";
import { useSocket } from "../hooks/useSocket";
import {
  Plus,
  MoreVertical,
  Edit2,
  Trash2,
  User,
  UserX,
  Archive,
  Save,
  X,
} from "lucide-react";

const TASK_STATUSES = ["todo", "in-progress", "done"];

export default function BoardDetail() {
  const { boardId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentBoard, loading: boardLoading } = useSelector(
    (state) => state.board,
  );
  const { tasks = [], loading: tasksLoading } = useSelector(
    (state) => state.task,
  );
  const { currentWorkspace } = useSelector((state) => state.workspace);
  const { user } = useSelector((state) => state.auth);

  // 🔥 DRAG STATE (STABLE)
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragSourceStatus, setDragSourceStatus] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState(null);

  // DROPDOWN MENU STATE
  const [openTaskDropdown, setOpenTaskDropdown] = useState(null);
  const [openBoardDropdown, setOpenBoardDropdown] = useState(false);

  // MODALS (ALL FEATURES KEPT)
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showTaskDetailsModal, setShowTaskDetailsModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showAssigneeListModal, setShowAssigneeListModal] = useState(false);
  const [showEditBoardModal, setShowEditBoardModal] = useState(false);

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium",
    dueDate: "",
  });

  const [taskFormData, setTaskFormData] = useState({
    title: "",
    description: "",
    priority: "medium",
    status: "todo",
    dueDate: "",
    assignedTo: null,
  });

  const [assignEmail, setAssignEmail] = useState("");
  const [workspaceMembers, setWorkspaceMembers] = useState([]);

  // Board Edit Form
  const [boardForm, setBoardForm] = useState({
    name: "",
    description: "",
    color: "#3b82f6",
  });

  // 🔌 SOCKET REAL-TIME (UNCHANGED FEATURE)
  const handleTaskSocketUpdate = useCallback(() => {
    dispatch(getTasksByBoard(boardId));
  }, [dispatch, boardId]);

  const { emitTaskMove, emitTaskCreate, emitTaskUpdate, emitTaskDelete } =
    useSocket(boardId, handleTaskSocketUpdate);

  // CLOSE DROPDOWN WHEN CLICKING OUTSIDE
  useEffect(() => {
    const handleClickOutside = () => {
      setOpenTaskDropdown(null);
      setOpenBoardDropdown(false);
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // INITIALIZE BOARD FORM WHEN BOARD LOADS
  useEffect(() => {
    if (currentBoard) {
      setBoardForm({
        name: currentBoard.name || "",
        description: currentBoard.description || "",
        color: currentBoard.color || "#3b82f6",
      });
    }
  }, [currentBoard]);

  useEffect(() => {
    dispatch(getSingleBoard(boardId));
    dispatch(getTasksByBoard(boardId));
  }, [dispatch, boardId]);

  // 🔗 LOAD WORKSPACE MEMBERS FROM BOARD'S WORKSPACE
  useEffect(() => {
    if (currentBoard?.workspace && !currentWorkspace) {
      dispatch(getSingleWorkspace(currentBoard.workspace));
    } else if (currentWorkspace?.members) {
      // Extract members from current workspace and populate with user details
      const members = currentWorkspace.members.map((m) => ({
        _id: m.user._id || m.user,
        name: m.user.name || "Unknown",
        email: m.user.email || "",
        role: m.role,
      }));
      setWorkspaceMembers(members);
    }
  }, [currentBoard, currentWorkspace, dispatch]);

  // 🚀 PERFORMANCE OPTIMIZED GROUPING (NO RENDER BUG)
  const groupedTasks = useMemo(() => {
    const safeTasks = Array.isArray(tasks) ? tasks : [];
    const groups = {
      todo: [],
      "in-progress": [],
      done: [],
    };

    for (const task of safeTasks) {
      const status = task.status || "todo";
      if (groups[status]) {
        groups[status].push(task);
      } else {
        groups.todo.push(task);
      }
    }

    return groups;
  }, [tasks]);

  // 🟢 CREATE TASK (FEATURE PRESERVED)
  const handleCreateTask = async () => {
    if (!newTask.title.trim()) return;

    const res = await dispatch(createTask({ boardId, data: newTask })).unwrap();

    emitTaskCreate(res, boardId);

    setNewTask({
      title: "",
      description: "",
      priority: "medium",
      dueDate: "",
    });
    setShowCreateModal(false);
  };

  // 🔥 FIXED DRAG START (PRODUCTION SAFE)
  const handleDragStart = (e, task, status) => {
    e.stopPropagation();
    setDraggedTask(task);
    setDragSourceStatus(status);

    e.dataTransfer.setData("taskId", task._id);
    e.dataTransfer.setData("sourceStatus", status);
    e.dataTransfer.effectAllowed = "move";
  };

  // 🔵 DRAG OVER COLUMN
  const handleDragOver = (e, status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverStatus(status);
  };

  const handleDragLeave = () => {
    setDragOverStatus(null);
  };

  // 🔴 MOVE TASK (NO DOUBLE FETCH BUG)
  const handleMoveTask = async (taskId, newStatus) => {
    try {
      await dispatch(
        moveTask({
          taskId,
          data: { status: newStatus },
        }),
      ).unwrap();

      // REALTIME SOCKET
      emitTaskMove(taskId, newStatus, boardId);
    } catch (error) {
      console.error("Move failed:", error);
    }
  };

  // 🔥 FINAL DROP HANDLER (STABLE KANBAN BEHAVIOUR)
  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    e.stopPropagation();

    const taskId = e.dataTransfer.getData("taskId");
    const sourceStatus = e.dataTransfer.getData("sourceStatus");

    setDragOverStatus(null);

    if (!taskId || sourceStatus === targetStatus) {
      setDraggedTask(null);
      setDragSourceStatus(null);
      return;
    }

    await handleMoveTask(taskId, targetStatus);

    setDraggedTask(null);
    setDragSourceStatus(null);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDragSourceStatus(null);
    setDragOverStatus(null);
  };

  // 🟣 TASK CLICK (DETAIL MODAL FEATURE KEPT)
  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setTaskFormData({
      ...task,
      dueDate: task.dueDate?.split("T")[0] || "",
    });
    setShowTaskDetailsModal(true);
  };

  const handleSaveTask = async () => {
    await dispatch(
      updateTask({
        taskId: selectedTask._id,
        data: taskFormData,
      }),
    ).unwrap();

    emitTaskUpdate(selectedTask._id, taskFormData, boardId);
    setShowTaskDetailsModal(false);
  };

  const handleDeleteTask = async (id) => {
    await dispatch(deleteTask(id)).unwrap();
    emitTaskDelete(id, boardId);
    setShowTaskDetailsModal(false);
    setOpenTaskDropdown(null);
  };

  // 🎯 DROPDOWN MENU HANDLERS
  const handleTaskMenuClick = (e, task) => {
    e.stopPropagation();
    setOpenTaskDropdown(openTaskDropdown === task._id ? null : task._id);
  };

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setTaskFormData({
      ...task,
      dueDate: task.dueDate?.split("T")[0] || "",
    });
    setShowTaskDetailsModal(true);
    setOpenTaskDropdown(null);
  };

  const handleQuickDelete = async (taskId) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      await dispatch(deleteTask(taskId)).unwrap();
      emitTaskDelete(taskId, boardId);
      setOpenTaskDropdown(null);
    }
  };

  const handleOpenAssignModal = (task) => {
    setSelectedTask(task);
    setAssignEmail("");
    setShowAssigneeListModal(true);
    setOpenTaskDropdown(null);
  };

  const handleAssignTaskToUser = async () => {
    if (!assignEmail.trim()) {
      alert("Please enter a user email");
      return;
    }

    try {
      // Find user by email from workspace members
      const targetUser = workspaceMembers.find(
        (m) => m.email.toLowerCase() === assignEmail.toLowerCase(),
      );

      if (!targetUser) {
        alert(
          "User not found in workspace members. Please enter a valid email.",
        );
        return;
      }

      // Check if already assigned
      const alreadyAssigned = selectedTask.assignedTo?.some(
        (a) => (a._id || a) === targetUser._id,
      );

      if (alreadyAssigned) {
        alert("User is already assigned to this task");
        return;
      }

      await dispatch(
        assignTask({
          taskId: selectedTask._id,
          data: { userId: targetUser._id },
        }),
      ).unwrap();

      emitTaskUpdate(selectedTask._id, { assignedTo: targetUser._id }, boardId);
      setAssignEmail("");
      alert("User assigned successfully!");
      setShowAssigneeListModal(false);
    } catch (error) {
      console.error("Assign failed:", error);
      alert("Failed to assign user: " + (error.message || "Unknown error"));
    }
  };

  const handleRemoveAssignee = async (taskId, userId) => {
    if (window.confirm("Remove this user from task?")) {
      try {
        await dispatch(removeAssignee({ taskId, userId })).unwrap();
        emitTaskUpdate(taskId, {}, boardId);
        alert("User removed successfully!");
      } catch (error) {
        console.error("Remove assignee failed:", error);
        alert("Failed to remove assignee");
      }
    }
  };

  // 🎛️ BOARD CONTROL HANDLERS
  const handleBoardMenuClick = (e) => {
    e.stopPropagation();
    setOpenBoardDropdown(!openBoardDropdown);
  };

  const handleEditBoardClick = () => {
    setShowEditBoardModal(true);
    setOpenBoardDropdown(false);
  };

  const handleSaveBoardChanges = async () => {
    if (!boardForm.name.trim()) {
      alert("Board name is required");
      return;
    }

    try {
      await dispatch(
        updateBoard({
          boardId: currentBoard._id,
          data: {
            name: boardForm.name,
            description: boardForm.description,
            color: boardForm.color,
          },
        }),
      ).unwrap();

      alert("Board updated successfully!");
      setShowEditBoardModal(false);
    } catch (error) {
      console.error("Update board failed:", error);
      alert("Failed to update board: " + (error.message || "Unknown error"));
    }
  };

  const handleArchiveBoard = async () => {
    if (
      window.confirm(
        "Are you sure you want to archive this board? This action cannot be undone.",
      )
    ) {
      try {
        await dispatch(deleteBoard(currentBoard._id)).unwrap();
        alert("Board archived successfully!");
        navigate(-1);
      } catch (error) {
        console.error("Archive board failed:", error);
        alert("Failed to archive board: " + (error.message || "Unknown error"));
      }
    }
  };

  if (boardLoading || tasksLoading) return <Loader />;

  return (
    <div className="min-h-screen bg-slate-50 w-full">
      {/* HEADER WITH BOARD CONTROLS */}
      <div className="w-full bg-white border-b px-4 md:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* BOARD INFO WITH COLOR INDICATOR */}
        <div className="flex items-start gap-3">
          <div
            className="w-4 h-4 rounded-full mt-2 flex-shrink-0 border border-gray-300"
            style={{ backgroundColor: currentBoard?.color || "#3b82f6" }}
          />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-blue-950">
              {currentBoard?.name}
            </h1>
            <p className="text-gray-500 text-sm">{currentBoard?.description}</p>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex flex-wrap gap-2 items-center">
          <Button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2"
          >
            <Plus size={18} /> Add Task
          </Button>

          {/* BOARD CONTROL DROPDOWN */}
          <div className="relative">
            <Button
              variant="outline"
              onClick={handleBoardMenuClick}
              className="flex items-center gap-2 p-2"
              title="Board options"
            >
              <MoreVertical size={18} />
            </Button>

            {openBoardDropdown && (
              <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg z-50 min-w-48">
                <button
                  onClick={handleEditBoardClick}
                  className="w-full text-left px-4 py-2 hover:bg-blue-50 flex items-center gap-2 text-sm text-gray-700 border-b"
                >
                  <Edit2 size={14} /> Edit Board
                </button>

                <button
                  onClick={handleArchiveBoard}
                  className="w-full text-left px-4 py-2 hover:bg-red-50 flex items-center gap-2 text-sm text-red-600"
                >
                  <Archive size={14} /> Archive Board
                </button>
              </div>
            )}
          </div>

          <Button variant="outline" onClick={() => navigate(-1)}>
            Back
          </Button>
        </div>
      </div>

      {/* KANBAN BOARD */}
      <div className="w-full px-3 md:px-6 py-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {TASK_STATUSES.map((status) => (
            <div
              key={status}
              className={`rounded-2xl p-4 min-h-125 border transition-all duration-200 ${
                dragOverStatus === status
                  ? "bg-blue-50 border-blue-500"
                  : "bg-white border-gray-200"
              }`}
              onDragOver={(e) => handleDragOver(e, status)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, status)}
            >
              {/* COLUMN HEADER */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold capitalize text-blue-950">
                  {status.replace("-", " ")}
                </h2>
                <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                  {groupedTasks[status]?.length || 0}
                </span>
              </div>

              {/* TASK LIST */}
              <div className="space-y-3">
                {groupedTasks[status]?.map((task) => (
                  <Card
                    key={task._id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task, status)}
                    onDragEnd={handleDragEnd}
                    className="p-4 cursor-grab active:cursor-grabbing hover:shadow-lg transition relative group"
                  >
                    {/* HEADER WITH TITLE AND DROPDOWN BUTTON */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3
                        className="font-semibold text-gray-900 text-sm flex-1 cursor-pointer hover:text-blue-600"
                        onClick={() => handleTaskClick(task)}
                      >
                        {task.title}
                      </h3>

                      {/* 3-DOT DROPDOWN BUTTON */}
                      <div className="relative">
                        <button
                          onClick={(e) => handleTaskMenuClick(e, task)}
                          className="p-1 hover:bg-gray-100 rounded transition opacity-0 group-hover:opacity-100"
                          title="Task actions"
                        >
                          <MoreVertical size={16} className="text-gray-600" />
                        </button>

                        {/* DROPDOWN MENU */}
                        {openTaskDropdown === task._id && (
                          <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg z-50 min-w-48">
                            <button
                              onClick={() => handleEditTask(task)}
                              className="w-full text-left px-4 py-2 hover:bg-blue-50 flex items-center gap-2 text-sm text-gray-700 border-b"
                            >
                              <Edit2 size={14} /> Edit Task
                            </button>

                            <button
                              onClick={() => handleOpenAssignModal(task)}
                              className="w-full text-left px-4 py-2 hover:bg-blue-50 flex items-center gap-2 text-sm text-gray-700 border-b"
                            >
                              <User size={14} /> Assign User
                            </button>

                            <button
                              onClick={() => handleQuickDelete(task._id)}
                              className="w-full text-left px-4 py-2 hover:bg-red-50 flex items-center gap-2 text-sm text-red-600"
                            >
                              <Trash2 size={14} /> Delete Task
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-gray-500 line-clamp-2 mb-2">
                      {task.description}
                    </p>

                    {/* ASSIGNEES */}
                    {Array.isArray(task.assignedTo) &&
                      task.assignedTo.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {task.assignedTo.map((assignee) => (
                            <div
                              key={assignee._id || assignee}
                              className="text-xs bg-blue-50 p-2 rounded flex items-center justify-between group/assignee"
                            >
                              <span>👤 {assignee.name || assignee}</span>
                              <button
                                onClick={() =>
                                  handleRemoveAssignee(
                                    task._id,
                                    assignee._id || assignee,
                                  )
                                }
                                className="opacity-0 group-hover/assignee:opacity-100 transition"
                                title="Remove assignee"
                              >
                                <UserX
                                  size={12}
                                  className="text-red-500 hover:text-red-700"
                                />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                    <div className="flex justify-between mt-3 text-xs">
                      <span className="bg-rose-100 text-rose-600 px-2 py-1 rounded">
                        {task.priority}
                      </span>

                      {task.dueDate && (
                        <span className="text-gray-400">
                          {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    {/* QUICK STATUS BUTTONS (VISIBLE ON HOVER) */}
                    <div className="mt-3 pt-3 border-t opacity-0 group-hover:opacity-100 transition">
                      <p className="text-xs text-gray-500 mb-2 font-semibold">
                        Quick Status Change:
                      </p>
                      <div className="flex gap-1">
                        {TASK_STATUSES.map((status) => (
                          <button
                            key={status}
                            onClick={() => handleMoveTask(task._id, status)}
                            className={`text-xs px-2 py-1 rounded transition font-medium flex-1 ${
                              task.status === status
                                ? "bg-blue-600 text-white"
                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                            }`}
                            title={`Move to ${status}`}
                          >
                            {status === "in-progress"
                              ? "Progress"
                              : status.charAt(0).toUpperCase() +
                                status.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </Card>
                ))}

                {groupedTasks[status]?.length === 0 && (
                  <p className="text-center text-gray-400 text-sm py-10">
                    No tasks here
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CREATE TASK MODAL (FEATURE NOT REMOVED) */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">Create Task</h2>

            <input
              type="text"
              placeholder="Title"
              value={newTask.title}
              onChange={(e) =>
                setNewTask({ ...newTask, title: e.target.value })
              }
              className="w-full border p-2 rounded mb-3"
            />

            <textarea
              placeholder="Description"
              value={newTask.description}
              onChange={(e) =>
                setNewTask({
                  ...newTask,
                  description: e.target.value,
                })
              }
              className="w-full border p-2 rounded mb-3"
            />

            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleCreateTask}>Create</Button>
            </div>
          </Card>
        </div>
      )}

      {/* ASSIGNEE MANAGEMENT MODAL */}
      {showAssigneeListModal && selectedTask && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">Manage Assignees</h2>
            <p className="text-sm text-gray-600 mb-4">
              Task: {selectedTask.title}
            </p>

            {/* CURRENT ASSIGNEES */}
            {Array.isArray(selectedTask.assignedTo) &&
              selectedTask.assignedTo.length > 0 && (
                <div className="mb-4">
                  <h3 className="font-semibold text-sm mb-2">
                    Current Assignees
                  </h3>
                  <div className="space-y-2 bg-blue-50 p-3 rounded">
                    {selectedTask.assignedTo.map((assignee) => (
                      <div
                        key={assignee._id || assignee}
                        className="flex items-center justify-between text-sm"
                      >
                        <span>👤 {assignee.name || assignee}</span>
                        <button
                          onClick={() =>
                            handleRemoveAssignee(
                              selectedTask._id,
                              assignee._id || assignee,
                            )
                          }
                          className="text-red-600 hover:text-red-800 text-xs"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* ADD NEW ASSIGNEE */}
            <h3 className="font-semibold text-sm mb-2">Add Assignee</h3>
            <div className="flex gap-2 mb-3">
              <input
                type="email"
                placeholder="User email"
                value={assignEmail}
                onChange={(e) => setAssignEmail(e.target.value)}
                className="flex-1 border p-2 rounded text-sm"
              />
              <Button onClick={handleAssignTaskToUser} className="text-sm px-3">
                Add
              </Button>
            </div>

            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setShowAssigneeListModal(false)}
              >
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* TASK DETAILS & EDIT MODAL */}
      {showTaskDetailsModal && selectedTask && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-2xl p-6 max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Task Details</h2>
              <button
                onClick={() => setShowTaskDetailsModal(false)}
                className="p-1 hover:bg-gray-100 rounded transition"
              >
                <X size={20} className="text-gray-600" />
              </button>
            </div>

            {/* TASK TITLE */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Task Title
              </label>
              <input
                type="text"
                placeholder="Enter task title"
                value={taskFormData.title}
                onChange={(e) =>
                  setTaskFormData({ ...taskFormData, title: e.target.value })
                }
                className="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* TASK DESCRIPTION */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Description
              </label>
              <textarea
                placeholder="Enter task description"
                value={taskFormData.description}
                onChange={(e) =>
                  setTaskFormData({
                    ...taskFormData,
                    description: e.target.value,
                  })
                }
                className="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                rows="3"
              />
            </div>

            {/* STATUS SELECTOR */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Status
              </label>
              <div className="flex gap-2">
                {TASK_STATUSES.map((status) => (
                  <button
                    key={status}
                    onClick={() => setTaskFormData({ ...taskFormData, status })}
                    className={`flex-1 px-3 py-2 rounded text-sm font-medium transition ${
                      taskFormData.status === status
                        ? "bg-blue-600 text-white border-2 border-blue-700"
                        : "bg-gray-100 text-gray-700 border-2 border-gray-300 hover:bg-gray-200"
                    }`}
                  >
                    {status === "in-progress"
                      ? "In Progress"
                      : status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* PRIORITY & DUE DATE IN SAME ROW */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              {/* PRIORITY */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  value={taskFormData.priority}
                  onChange={(e) =>
                    setTaskFormData({
                      ...taskFormData,
                      priority: e.target.value,
                    })
                  }
                  className="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              {/* DUE DATE */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={taskFormData.dueDate}
                  onChange={(e) =>
                    setTaskFormData({
                      ...taskFormData,
                      dueDate: e.target.value,
                    })
                  }
                  className="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            {/* ASSIGNEES */}
            {Array.isArray(selectedTask.assignedTo) &&
              selectedTask.assignedTo.length > 0 && (
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Assigned To
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {selectedTask.assignedTo.map((assignee) => (
                      <div
                        key={assignee._id || assignee}
                        className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium flex items-center gap-2"
                      >
                        {assignee.name || assignee}
                        <button
                          onClick={() =>
                            handleRemoveAssignee(
                              selectedTask._id,
                              assignee._id || assignee,
                            )
                          }
                          className="text-blue-600 hover:text-blue-800"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* ACTION BUTTONS */}
            <div className="flex gap-3 justify-end pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setShowTaskDetailsModal(false)}
                className="flex items-center gap-2"
              >
                <X size={16} /> Close
              </Button>
              <Button
                onClick={() => handleOpenAssignModal(selectedTask)}
                className="flex items-center gap-2"
              >
                <User size={16} /> Manage Assignees
              </Button>
              <Button
                onClick={handleSaveTask}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
              >
                <Save size={16} /> Save Changes
              </Button>
              <Button
                onClick={() => handleQuickDelete(selectedTask._id)}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700"
              >
                <Trash2 size={16} /> Delete
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* EDIT BOARD MODAL */}
      {showEditBoardModal && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50 p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Edit Board</h2>
              <button
                onClick={() => setShowEditBoardModal(false)}
                className="p-1 hover:bg-gray-100 rounded transition"
              >
                <X size={20} className="text-gray-600" />
              </button>
            </div>

            {/* BOARD NAME */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Board Name
              </label>
              <input
                type="text"
                placeholder="Enter board name"
                value={boardForm.name}
                onChange={(e) =>
                  setBoardForm({ ...boardForm, name: e.target.value })
                }
                className="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            {/* BOARD DESCRIPTION */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Description
              </label>
              <textarea
                placeholder="Enter board description (optional)"
                value={boardForm.description}
                onChange={(e) =>
                  setBoardForm({ ...boardForm, description: e.target.value })
                }
                className="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                rows="3"
              />
            </div>

            {/* BOARD COLOR PICKER */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Board Color
              </label>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <input
                    type="color"
                    value={boardForm.color}
                    onChange={(e) =>
                      setBoardForm({ ...boardForm, color: e.target.value })
                    }
                    className="w-12 h-12 rounded cursor-pointer border"
                  />
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    value={boardForm.color}
                    onChange={(e) =>
                      setBoardForm({ ...boardForm, color: e.target.value })
                    }
                    placeholder="#000000"
                    className="w-full border p-2 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div
                  className="w-12 h-12 rounded border-2 border-gray-300"
                  style={{ backgroundColor: boardForm.color }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Color preview will appear above
              </p>
            </div>

            {/* COLOR PRESET PALETTE */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Quick Colors
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  "#3b82f6",
                  "#ef4444",
                  "#10b981",
                  "#f59e0b",
                  "#8b5cf6",
                  "#ec4899",
                  "#06b6d4",
                  "#6366f1",
                ].map((color) => (
                  <button
                    key={color}
                    onClick={() => setBoardForm({ ...boardForm, color: color })}
                    className={`w-8 h-8 rounded cursor-pointer border-2 transition ${
                      boardForm.color === color
                        ? "border-gray-800 scale-110"
                        : "border-gray-300"
                    }`}
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
            </div>

            {/* BUTTONS */}
            <div className="flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowEditBoardModal(false)}
                className="flex items-center gap-2"
              >
                <X size={16} /> Cancel
              </Button>
              <Button
                onClick={handleSaveBoardChanges}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
              >
                <Save size={16} /> Save Changes
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
