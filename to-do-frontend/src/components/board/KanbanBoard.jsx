import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  horizontalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Plus, GripVertical } from "lucide-react";
import toast from "react-hot-toast";
import { emitTaskMoved } from "../../services/socketService";

const STATUS_COLUMNS = [
  {
    id: "todo",
    label: "Todo",
    color: "bg-gray-100",
    textColor: "text-gray-700",
  },
  {
    id: "in-progress",
    label: "In Progress",
    color: "bg-blue-100",
    textColor: "text-blue-700",
  },
  {
    id: "review",
    label: "Review",
    color: "bg-purple-100",
    textColor: "text-purple-700",
  },
  {
    id: "done",
    label: "Done",
    color: "bg-green-100",
    textColor: "text-green-700",
  },
];

const TaskCard = ({ task }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-surface dark:bg-dark-surface border border-border dark:border-dark-border rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing"
    >
      <div className="flex gap-2 items-start">
        <div
          {...attributes}
          {...listeners}
          className="shrink-0 text-muted dark:text-dark-muted hover:text-primary dark:hover:text-dark-primary"
        >
          <GripVertical size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-primary dark:text-dark-primary truncate">
            {task.title}
          </p>
          {task.description && (
            <p className="text-xs text-muted dark:text-dark-muted line-clamp-2 mt-1">
              {task.description}
            </p>
          )}
          <div className="flex gap-2 mt-2">
            {task.priority && (
              <span
                className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                  task.priority === "high"
                    ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400"
                    : task.priority === "medium"
                      ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400"
                      : "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400"
                }`}
              >
                {task.priority}
              </span>
            )}
            {task.assignee && (
              <span className="inline-block px-2 py-1 rounded text-xs bg-accent/20 dark:bg-dark-accent/20 text-accent dark:text-dark-accent">
                {task.assignee.name?.split(" ")[0]}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const KanbanColumn = ({ status, tasks }) => {
  const { setNodeRef } = useSortable({
    id: status,
    data: {
      type: "column",
    },
  });

  const column = STATUS_COLUMNS.find((col) => col.id === status);

  return (
    <div
      ref={setNodeRef}
      className="flex-1 min-w-80 bg-muted/30 dark:bg-dark-muted/20 rounded-lg p-4"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${column?.color}`}></div>
          <h3 className="font-semibold text-primary dark:text-dark-primary">
            {column?.label}
          </h3>
          <span className="bg-muted dark:bg-dark-muted text-muted dark:text-dark-muted text-xs rounded-full w-6 h-6 flex items-center justify-center">
            {tasks.length}
          </span>
        </div>
      </div>

      <SortableContext
        items={tasks.map((t) => t._id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3 min-h-96">
          {tasks.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-muted dark:text-dark-muted">
              <p className="text-sm">No tasks yet</p>
            </div>
          ) : (
            tasks.map((task) => <TaskCard key={task._id} task={task} />)
          )}
        </div>
      </SortableContext>

      <button className="w-full mt-4 py-2 text-sm text-muted dark:text-dark-muted hover:text-primary dark:hover:text-dark-primary border border-dashed border-muted dark:border-dark-muted rounded-lg hover:border-primary dark:hover:border-dark-primary transition-colors flex items-center justify-center gap-2">
        <Plus size={16} /> Add Task
      </button>
    </div>
  );
};

export default function KanbanBoard({
  boardId,
  tasks = [],
  isLoading = false,
}) {
  const dispatch = useDispatch();
  const [items, setItems] = useState([]);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      distance: 8,
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    if (tasks && tasks.length > 0) {
      setItems(tasks);
    }
  }, [tasks]);

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeTask = items.find((t) => t._id === active.id);
    const overItem = items.find((t) => t._id === over.id);

    if (!activeTask || !overItem) return;

    const newStatus = overItem.status;

    if (activeTask.status !== newStatus) {
      // Task moved to different column
      const newPosition = items.filter((t) => t.status === newStatus).length;

      // Emit socket event
      emitTaskMoved(activeTask._id, newStatus, newPosition, boardId);

      // Update local state
      setItems(
        items.map((t) =>
          t._id === activeTask._id ? { ...t, status: newStatus } : t,
        ),
      );

      toast.success(`Task moved to ${newStatus}`);
    } else if (active.id !== over.id) {
      // Task reordered within same column
      const activeIndex = items.findIndex((t) => t._id === active.id);
      const overIndex = items.findIndex((t) => t._id === over.id);

      const newItems = arrayMove(items, activeIndex, overIndex);
      setItems(newItems);

      // Emit socket event for position change
      emitTaskMoved(activeTask._id, newStatus, overIndex, boardId);
    }
  };

  const handleDragCancel = () => {
    setActiveId(null);
  };

  // Group tasks by status
  const tasksByStatus = STATUS_COLUMNS.reduce((acc, col) => {
    acc[col.id] = items.filter((t) => t.status === col.id);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-x-auto">
        {STATUS_COLUMNS.map((col) => (
          <div
            key={col.id}
            className="flex-1 min-w-80 bg-muted/30 dark:bg-dark-muted/20 rounded-lg p-4 animate-pulse"
          >
            <div className="h-10 bg-muted dark:bg-dark-muted rounded mb-4"></div>
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-24 bg-muted dark:bg-dark-muted rounded"
                ></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUS_COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            status={col.id}
            tasks={tasksByStatus[col.id] || []}
          />
        ))}
      </div>

      <DragOverlay>
        {activeId ? (
          <TaskCard task={items.find((t) => t._id === activeId)} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
