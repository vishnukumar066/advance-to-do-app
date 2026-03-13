import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getMyInvitations,
  acceptInvitation,
  rejectInvitation,
} from "./invitationSlice";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import { CheckCircle, XCircle } from "lucide-react";

export default function Invitations() {
  const dispatch = useDispatch();
  const { invitations, loading } = useSelector((state) => state.invitation);

  useEffect(() => {
    dispatch(getMyInvitations());
  }, [dispatch]);

  const handleAccept = (invitationId) => {
    dispatch(acceptInvitation(invitationId));
  };

  const handleReject = (invitationId) => {
    dispatch(
      rejectInvitation({ invitationId, data: { reason: "User declined" } }),
    );
  };

  if (loading) return <Loader />;

  // Safety check: ensure invitations is an array
  const invitationList = Array.isArray(invitations) ? invitations : [];

  return (
    <div className="min-h-screen bg-slate-300">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-blue-950 mb-8">
          Workspace Invitations
        </h1>

        {invitationList.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-stone-400">No pending invitations</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {invitationList.map((invitation) => (
              <Card key={invitation._id} className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {invitation.workspace?.name}
                    </h3>
                    <p className="text-stone-400 text-sm mt-1">
                      Invited by {invitation.invitedBy?.name} as{" "}
                      {invitation.role}
                    </p>
                    {invitation.workspace?.description && (
                      <p className="text-stone-400 text-sm mt-2">
                        {invitation.workspace.description}
                      </p>
                    )}
                  </div>
                  <span className="text-xs text-stone-400">
                    {new Date(invitation.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex gap-3">
                  <Button
                    onClick={() => handleAccept(invitation._id)}
                    className="flex items-center gap-2 flex-1 justify-center"
                  >
                    <CheckCircle size={18} /> Accept
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleReject(invitation._id)}
                    className="flex items-center gap-2 flex-1 justify-center"
                  >
                    <XCircle size={18} /> Reject
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
