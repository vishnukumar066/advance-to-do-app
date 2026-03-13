import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setCurrentWorkspace,
  getUserWorkspaces,
} from "../../features/workspace/workspaceSlice";
import { ChevronDown, Plus } from "lucide-react";
import CreateWorkspaceModal from "./CreateWorkspaceModal";

export default function WorkspaceSwitcher() {
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const { workspaces, currentWorkspace } = useSelector(
    (state) => state.workspace,
  );

  useEffect(() => {
    if (!workspaces || workspaces.length === 0) {
      dispatch(getUserWorkspaces());
    }
  }, [dispatch, workspaces]);

  const handleSelectWorkspace = (workspace) => {
    dispatch(setCurrentWorkspace(workspace));
    setIsOpen(false);
  };

  const displayName = currentWorkspace?.name || "Select Workspace";

  return (
    <>
      <div className="relative w-full">
        {/* Trigger Button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="
            w-full px-4 py-3
            flex items-center justify-between
            bg-[#FFFFFF]
            border border-[#B3A394]
            rounded-xl
            shadow-sm
            hover:bg-[#CDD7D6]/40
            transition-all duration-200
            text-[#102542]
            font-semibold
            focus:outline-none
            focus:ring-2 focus:ring-[#F87060]
            focus:border-[#F87060]
          "
        >
          <span className="truncate">{displayName}</span>
          <ChevronDown
            size={20}
            className={`transition-transform duration-200 text-[#102542]/70 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {/* Dropdown */}
        {isOpen && (
          <div
            className="
              absolute top-full left-0 right-0 mt-2
              bg-[#FFFFFF]
              border border-[#B3A394]
              rounded-xl
              shadow-lg
              z-50
              overflow-hidden
            "
          >
            {/* Workspace List */}
            <div className="max-h-64 overflow-y-auto">
              {workspaces?.map((workspace) => {
                const isActive = currentWorkspace?._id === workspace._id;

                return (
                  <button
                    key={workspace._id}
                    onClick={() => handleSelectWorkspace(workspace)}
                    className={`
                      w-full px-4 py-3 text-left
                      transition-all duration-150
                      border-b border-[#B3A394]/40 last:border-b-0
                      ${
                        isActive
                          ? "bg-[#F87060]/10 text-[#F87060]"
                          : "text-[#102542] hover:bg-[#CDD7D6]"
                      }
                    `}
                  >
                    <div className="font-semibold text-sm">
                      {workspace.name}
                    </div>

                    {workspace.description && (
                      <div className="text-xs text-[#102542]/60 mt-1">
                        {workspace.description}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Create Workspace Button */}
            <button
              onClick={() => {
                setIsCreateModalOpen(true);
                setIsOpen(false);
              }}
              className="
                w-full px-4 py-3
                flex items-center gap-2
                text-[#F87060]
                font-semibold
                hover:bg-[#CDD7D6]
                transition-colors
                border-t border-[#B3A394]/60
              "
            >
              <Plus size={18} />
              Create New Workspace
            </button>
          </div>
        )}
      </div>

      <CreateWorkspaceModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </>
  );
}
