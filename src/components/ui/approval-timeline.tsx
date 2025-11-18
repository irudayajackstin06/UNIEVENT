import { Check, Clock, Shield, AlertTriangle } from "lucide-react";

interface ApprovalTimelineProps {
  status: string;
  createdAt: string;
  adminApprovedAt?: string;
  superAdminApprovedAt?: string;
}

export function ApprovalTimeline({ status, createdAt, adminApprovedAt, superAdminApprovedAt }: ApprovalTimelineProps) {
  const isRejected = status.toLowerCase() === 'rejected';
  const isPendingAdmin = status.toLowerCase() === 'pending_admin';
  const isPendingSuperAdmin = status.toLowerCase() === 'pending_superadmin';
  const isApproved = status.toLowerCase() === 'approved';

  return (
    <div className="space-y-4 mt-4">
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-7 top-0 bottom-0 w-0.5 bg-gray-200"></div>

        {/* Created */}
        <div className="relative flex items-center mb-8">
          <div className="flex items-center justify-center w-14 h-14 bg-blue-100 rounded-full">
            <Clock className="w-6 h-6 text-blue-600" />
          </div>
          <div className="ml-4">
            <div className="font-medium">Event Created</div>
            <div className="text-sm text-muted-foreground">
              {new Date(createdAt).toLocaleString()}
            </div>
          </div>
        </div>

        {/* Admin Approval */}
        <div className="relative flex items-center mb-8">
          <div className={`flex items-center justify-center w-14 h-14 rounded-full
            ${isPendingAdmin ? 'bg-yellow-100' : 
              isRejected ? 'bg-red-100' :
              'bg-green-100'
            }`}>
            {isPendingAdmin ? (
              <Clock className="w-6 h-6 text-yellow-600" />
            ) : isRejected ? (
              <AlertTriangle className="w-6 h-6 text-red-600" />
            ) : (
              <Check className="w-6 h-6 text-green-600" />
            )}
          </div>
          <div className="ml-4">
            <div className="font-medium">Admin Approval</div>
            <div className="text-sm text-muted-foreground">
              {adminApprovedAt ? 
                new Date(adminApprovedAt).toLocaleString() : 
                isRejected ? "Rejected" : "Pending"
              }
            </div>
          </div>
        </div>

        {/* Super Admin Approval */}
        <div className="relative flex items-center">
          <div className={`flex items-center justify-center w-14 h-14 rounded-full
            ${!isPendingSuperAdmin && !isApproved ? 'bg-gray-100' :
              isPendingSuperAdmin ? 'bg-blue-100' :
              isApproved ? 'bg-green-100' :
              'bg-gray-100'
            }`}>
            {isPendingSuperAdmin ? (
              <Shield className="w-6 h-6 text-blue-600" />
            ) : isApproved ? (
              <Check className="w-6 h-6 text-green-600" />
            ) : (
              <Shield className="w-6 h-6 text-gray-400" />
            )}
          </div>
          <div className="ml-4">
            <div className="font-medium">Super Admin Approval</div>
            <div className="text-sm text-muted-foreground">
              {superAdminApprovedAt ? 
                new Date(superAdminApprovedAt).toLocaleString() :
                isPendingSuperAdmin ? "Pending" : "Waiting for admin approval"
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}