import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateMemberRole } from "../../features/workspace/workspaceSlice";
import { Trash2, Shield, Users } from "lucide-react";
import toast from "react-hot-toast";

const ROLES = [
  { value: "admin", label: "Admin", icon: "👑" },
  { value: "member", label: "Member", icon: "👤" },
  { value: "viewer", label: "Viewer", icon: "👁️" },
];

export default function MemberManagement() {
  const dispatch = useDispatch();
  const [selectedMember, setSelectedMember] = useState(null);
  const { currentWorkspace, loading } = useSelector((state) => state.workspace);
  const members = currentWorkspace?.members || [];

  const handleRoleChange = async (memberId, newRole) => {
    try {
      await dispatch(
        updateMemberRole({
          workspaceId: currentWorkspace._id,
          memberId,
          data: { role: newRole },
        }),
      ).unwrap();
      toast.success("Member role updated!");
      setSelectedMember(null);
    } catch (error) {
      toast.error(error?.message || "Failed to update member role");
    }
  };

  if (!currentWorkspace) {
    return (
      <div className="text-center py-8 text-muted dark:text-dark-muted">
        <p>No workspace selected</p>
      </div>
    );
  }

  return (
    <div className="bg-surface dark:bg-dark-surface rounded-lg border border-border dark:border-dark-border overflow-hidden">
      <div className="p-6 border-b border-border dark:border-dark-border">
        <div className="flex items-center gap-2">
          <Users size={24} className="text-accent dark:text-dark-accent" />
          <div>
            <h3 className="text-lg font-semibold text-primary dark:text-dark-primary">
              Members
            </h3>
            <p className="text-sm text-muted dark:text-dark-muted">
              Manage workspace members and their roles
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border dark:border-dark-border bg-muted/50 dark:bg-dark-muted/20">
              <th className="px-6 py-3 text-left text-xs font-semibold text-primary dark:text-dark-primary uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-primary dark:text-dark-primary uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-primary dark:text-dark-primary uppercase tracking-wider">
                Role
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-primary dark:text-dark-primary uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {members.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-8 text-center">
                  <p className="text-muted dark:text-dark-muted">
                    No members yet
                  </p>
                </td>
              </tr>
            ) : (
              members.map((member) => (
                <tr
                  key={member._id}
                  className="border-b border-border dark:border-dark-border hover:bg-muted/50 dark:hover:bg-dark-muted/20 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="font-medium text-primary dark:text-dark-primary">
                      {member.name}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-muted dark:text-dark-muted text-sm">
                      {member.email}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="relative inline-block">
                      <button
                        onClick={() =>
                          setSelectedMember(
                            selectedMember === member._id ? null : member._id,
                          )
                        }
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                          member.role === "admin"
                            ? "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
                            : member.role === "member"
                              ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
                              : "bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-400"
                        } hover:opacity-80`}
                      >
                        {ROLES.find((r) => r.value === member.role)?.icon}
                        {ROLES.find((r) => r.value === member.role)?.label}
                      </button>

                      {selectedMember === member._id && (
                        <div className="absolute top-full left-0 mt-2 bg-surface dark:bg-dark-surface border border-border dark:border-dark-border rounded-lg shadow-lg z-20">
                          {ROLES.map((role) => (
                            <button
                              key={role.value}
                              onClick={() =>
                                handleRoleChange(member._id, role.value)
                              }
                              disabled={loading || member.role === role.value}
                              className={`w-full px-4 py-2 text-left text-sm hover:bg-muted dark:hover:bg-dark-muted transition-colors ${
                                member.role === role.value
                                  ? "bg-accent/20 dark:bg-dark-accent/20 text-accent dark:text-dark-accent font-medium"
                                  : "text-primary dark:text-dark-primary"
                              } disabled:opacity-50`}
                            >
                              {role.icon} {role.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-red-500 hover:text-red-700 transition-colors p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
