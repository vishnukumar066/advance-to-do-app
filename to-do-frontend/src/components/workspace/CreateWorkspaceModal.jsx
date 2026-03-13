import { useState } from "react";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createWorkspace } from "../../features/workspace/workspaceSlice";
import { X } from "lucide-react";
import toast from "react-hot-toast";

const workspaceSchema = z.object({
  name: z.string().min(3, "Workspace name must be at least 3 characters"),
  description: z.string().optional(),
});

export default function CreateWorkspaceModal({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(workspaceSchema),
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      await dispatch(createWorkspace(data)).unwrap();
      toast.success("Workspace created successfully!");
      reset();
      onClose();
    } catch (error) {
      toast.error(error?.message || "Failed to create workspace");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      {/* Modal Card */}
      <div className="w-full max-w-md mx-4 bg-white rounded-2xl shadow-xl border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">
            Create New Workspace
          </h2>

          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Workspace Name */}
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-2">
              Workspace Name
            </label>
            <input
              type="text"
              placeholder="My Awesome Workspace"
              {...register("name")}
              className="
                w-full px-3 py-2.5
                rounded-lg
                border border-slate-300
                bg-slate-50
                text-slate-900
                placeholder:text-slate-400
                focus:outline-none
                focus:ring-2 focus:ring-rose-500
                focus:border-rose-500
                transition-all
              "
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-2">
              Description (Optional)
            </label>
            <textarea
              placeholder="What is this workspace for?"
              {...register("description")}
              className="
                w-full px-3 py-2.5
                rounded-lg
                border border-slate-300
                bg-slate-50
                text-slate-900
                placeholder:text-slate-400
                focus:outline-none
                focus:ring-2 focus:ring-rose-500
                focus:border-rose-500
                resize-none h-24
                transition-all
              "
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="
                flex-1 px-4 py-2.5
                rounded-lg
                border border-slate-300
                text-slate-700
                font-medium
                hover:bg-slate-100
                transition-colors
              "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="
                flex-1 px-4 py-2.5
                rounded-lg
                bg-rose-500
                text-white
                font-semibold
                hover:bg-rose-600
                disabled:opacity-50
                disabled:cursor-not-allowed
                transition-all
                shadow-sm
              "
            >
              {isLoading ? "Creating..." : "Create Workspace"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
