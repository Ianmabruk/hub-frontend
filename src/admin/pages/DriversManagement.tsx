import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, ChevronLeft, ChevronRight, Download, Eye, Minus, Plus, RefreshCw, Search, X } from "lucide-react";
import { adminApi } from "@/admin/api/adminApi";
import { ConfirmDialog, StatusBadge } from "@/admin/components/MetricCard";
import { uploadsApi } from "@/api/uploads";
import { useAuthStore } from "@/state/authStore";
import type { Driver, DriverVerificationStatus } from "@/types";

type DriverAction = "approve" | "reject" | "suspend";
type DriverStatusFilter = "all" | DriverVerificationStatus;
type DocumentKind = "passport_photo" | "licence_front" | "licence_back" | "vehicle_photo";

interface DriverListPage {
  items: Driver[];
  page: number;
  per_page: number;
  total: number;
  pages: number;
  has_next: boolean;
  has_prev: boolean;
}

const STATUSES: DriverStatusFilter[] = [
  "all",
  "incomplete",
  "pending",
  "pending_verification",
  "approved",
  "rejected",
  "suspended",
];
const VERIFICATION_STATUSES = STATUSES.filter(
  (value): value is DriverVerificationStatus => value !== "all",
);
const DOCUMENTS: { kind: DocumentKind; label: string }[] = [
  { kind: "passport_photo", label: "Passport photo" },
  { kind: "licence_front", label: "Licence front" },
  { kind: "licence_back", label: "Licence back" },
  { kind: "vehicle_photo", label: "Vehicle photo" },
];

export function DriversManagement() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const canManageDrivers = user?.role === "super_admin" || user?.role === "operations_admin";
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<DriverStatusFilter>("all");
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState<{ id: number; action: "suspend" } | null>(null);
  const [rejectDriverId, setRejectDriverId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [document, setDocument] = useState<{ driverId: number; kind: DocumentKind; label: string; uploadedAt: string | null } | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status]);

  const driversQuery = useQuery<DriverListPage>({
    queryKey: ["admin", "drivers", debouncedSearch, status, page],
    queryFn: async () => {
      const response = await adminApi.drivers({
        search: debouncedSearch || undefined,
        status: status === "all" ? undefined : status,
        page,
        per_page: 20,
      });
      if (!isDriverListPage(response)) {
        throw new Error("The server returned an invalid driver list.");
      }
      return response;
    },
    placeholderData: (previousData) => previousData,
  });

  const actionMutation = useMutation({
    mutationFn: ({ id, action, reason }: { id: number; action: DriverAction; reason?: string }) => {
      if (action === "approve") return adminApi.approveDriver(id);
      if (action === "reject") return adminApi.rejectDriver(id, reason || "");
      return adminApi.suspendDriver(id);
    },
    onSuccess: async (_result, variables) => {
      setNotice(`Driver ${variables.action === "approve" ? "approved" : `${variables.action}ed`}.`);
      setConfirm(null);
      setRejectDriverId(null);
      setRejectionReason("");
      await queryClient.invalidateQueries({ queryKey: ["admin", "drivers"] });
    },
  });

  const items = driversQuery.data?.items ?? [];
  const currentPage = driversQuery.data?.page ?? page;
  const totalPages = driversQuery.data?.pages ?? 0;

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <h1 className="text-xl font-bold text-ink">Driver Management</h1>
          {driversQuery.data && <p className="mt-1 text-xs text-text-muted">{driversQuery.data.total} drivers</p>}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative">
            <span className="sr-only">Search drivers</span>
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              className="input-field w-full pl-9 sm:w-56"
              placeholder="Name, email, phone or plate"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label>
            <span className="sr-only">Filter by verification status</span>
            <select
              className="input-field w-full capitalize sm:w-auto"
              value={status}
              onChange={(event) => setStatus(event.target.value as DriverStatusFilter)}
            >
              {STATUSES.map((value) => (
                <option key={value} value={value}>{value === "all" ? "All statuses" : value.replace(/_/g, " ")}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => void driversQuery.refetch()}
            disabled={driversQuery.isFetching}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-card border border-border-subtle px-3 text-xs font-semibold text-text-secondary hover:bg-surface disabled:opacity-60"
          >
            <RefreshCw size={14} className={driversQuery.isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {notice && (
        <div role="status" className="flex items-center justify-between rounded-card border border-success/20 bg-success/5 px-3 py-2 text-xs text-success">
          {notice}
          <button type="button" aria-label="Dismiss notification" onClick={() => setNotice("")}><X size={14} /></button>
        </div>
      )}
      {driversQuery.error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-danger-delta/20 bg-danger-delta/5 px-3 py-2 text-xs text-danger-delta">
          <span className="flex items-center gap-2"><AlertCircle size={15} />{driversQuery.error.message}</span>
          <button type="button" onClick={() => void driversQuery.refetch()} className="font-bold underline">Try again</button>
        </div>
      )}
      {actionMutation.error && (
        <div role="alert" className="rounded-card border border-danger-delta/20 bg-danger-delta/5 px-3 py-2 text-xs text-danger-delta">
          {actionMutation.error.message}
        </div>
      )}

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[940px] text-left text-sm">
            <thead>
              <tr className="border-b border-border-subtle bg-surface">
                <th className="p-3 font-medium text-text-muted">Driver</th>
                <th className="p-3 font-medium text-text-muted">Status</th>
                <th className="p-3 font-medium text-text-muted">Documents</th>
                <th className="p-3 font-medium text-text-muted">Trips</th>
                <th className="p-3 font-medium text-text-muted">Earnings</th>
                <th className="p-3 font-medium text-text-muted">Joined</th>
                <th className="p-3 font-medium text-text-muted">Actions</th>
              </tr>
            </thead>
            <tbody>
              {driversQuery.isPending ? (
                <tr><td colSpan={7} className="p-8 text-center text-text-muted" aria-live="polite">Loading drivers…</td></tr>
              ) : driversQuery.error && !driversQuery.data ? (
                <tr><td colSpan={7} className="p-8 text-center text-text-muted">Driver data could not be loaded.</td></tr>
              ) : items.length ? items.map((driver) => (
                <tr key={driver.id} className="border-b border-border-subtle transition hover:bg-surface/50">
                  <td className="p-3">
                    <div className="font-medium text-ink">{driver.full_name}</div>
                    <div className="text-xs text-text-muted">{driver.user?.email || driver.phone_number || "—"}</div>
                    {driver.vehicle_plate && <div className="mt-0.5 text-[10px] text-text-muted">{driver.vehicle_plate}</div>}
                  </td>
                  <td className="p-3"><StatusBadge status={driver.verification_status} /></td>
                  <td className="p-3">
                    <div className="flex max-w-[190px] flex-wrap gap-1">
                      {DOCUMENTS.map(({ kind, label }) => (
                        <button
                          key={kind}
                          type="button"
                          disabled={!driver.documents_submitted?.[kind]}
                          onClick={() => setDocument({
                            driverId: driver.id,
                            kind,
                            label,
                            uploadedAt: driver.document_submission_dates?.[kind] || null,
                          })}
                          aria-label={`${label}: ${driver.documents_submitted?.[kind] ? "view document" : "not submitted"}`}
                          className="inline-flex items-center gap-1 rounded-md border border-border-subtle px-1.5 py-1 text-[9px] text-text-secondary disabled:cursor-default disabled:opacity-45"
                          title={driver.document_submission_dates?.[kind]
                            ? `Uploaded ${formatDate(driver.document_submission_dates[kind] as string)}`
                            : "Not submitted"}
                        >
                          {driver.documents_submitted?.[kind] ? <Eye size={11} /> : null}
                          {label}
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="p-3 text-ink">{driver.total_trips}</td>
                  <td className="p-3 text-ink">${(driver.total_earnings_cents / 100).toFixed(2)}</td>
                  <td className="p-3 text-text-muted">{formatDate(driver.created_at)}</td>
                  <td className="p-3">
                    {canManageDrivers ? (
                      <div className="flex gap-1">
                        {driver.verification_status !== "approved" && (
                          <button
                            type="button"
                            onClick={() => actionMutation.mutate({ id: driver.id, action: "approve" })}
                            disabled={
                              actionMutation.isPending
                              || !driver.documents_submitted?.passport_photo
                              || !driver.documents_submitted?.licence_front
                              || !driver.documents_submitted?.vehicle_photo
                              || !driver.vehicle_category
                            }
                            title="Required documents and an approved vehicle category are needed"
                            className="rounded-md bg-success/10 px-2 py-1 text-[10px] font-semibold text-success hover:bg-success/20 disabled:opacity-50"
                          >
                            Approve
                          </button>
                        )}
                        {driver.verification_status !== "rejected" && (
                          <button
                            type="button"
                            onClick={() => setRejectDriverId(driver.id)}
                            disabled={actionMutation.isPending}
                            className="rounded-md bg-danger-delta/10 px-2 py-1 text-[10px] font-semibold text-danger-delta hover:bg-danger-delta/20 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        )}
                        {driver.verification_status !== "suspended" && (
                          <button
                            type="button"
                            onClick={() => setConfirm({ id: driver.id, action: "suspend" })}
                            disabled={actionMutation.isPending}
                            className="rounded-md bg-text-secondary/10 px-2 py-1 text-[10px] font-semibold text-text-secondary hover:bg-text-secondary/20 disabled:opacity-50"
                          >
                            Suspend
                          </button>
                        )}
                      </div>
                    ) : <span className="text-xs text-text-muted">Read only</span>}
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={7} className="p-8 text-center text-text-muted">No drivers match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        {driversQuery.data && (
          <footer className="flex items-center justify-between border-t border-border-subtle px-3 py-2">
            <span className="text-[11px] text-text-muted">
              Page {Math.max(currentPage, 1)} of {Math.max(totalPages, 1)}
            </span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={!driversQuery.data.has_prev || driversQuery.isFetching}
                aria-label="Previous page"
                className="rounded-md border border-border-subtle p-1.5 text-text-secondary disabled:opacity-40"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => setPage((value) => value + 1)}
                disabled={!driversQuery.data.has_next || driversQuery.isFetching}
                aria-label="Next page"
                className="rounded-md border border-border-subtle p-1.5 text-text-secondary disabled:opacity-40"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </footer>
        )}
      </div>

      <ConfirmDialog
        open={!!confirm}
        onConfirm={() => {
          if (confirm) actionMutation.mutate(confirm);
        }}
        onCancel={() => setConfirm(null)}
        title={`Confirm ${confirm?.action ?? "action"}`}
      >
        Are you sure you want to {confirm?.action} this driver?
      </ConfirmDialog>
      {rejectDriverId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="reject-driver-title" className="w-full max-w-lg rounded-card border border-border-subtle bg-app p-5 shadow-frame">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="reject-driver-title" className="text-base font-bold text-ink">Reject driver application</h2>
                <p className="mt-1 text-xs text-text-muted">Provide a clear reason so the driver knows what to correct.</p>
              </div>
              <button type="button" onClick={() => setRejectDriverId(null)} aria-label="Close rejection dialog"><X size={18} /></button>
            </div>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-xs font-semibold text-text-secondary">Rejection reason</span>
              <textarea
                className="input-field min-h-28 w-full resize-y"
                minLength={5}
                maxLength={2000}
                required
                value={rejectionReason}
                onChange={(event) => setRejectionReason(event.target.value)}
              />
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setRejectDriverId(null)} className="rounded-lg border border-border-subtle px-3 py-2 text-xs font-semibold">Cancel</button>
              <button
                type="button"
                disabled={actionMutation.isPending || rejectionReason.trim().length < 5}
                onClick={() => actionMutation.mutate({ id: rejectDriverId, action: "reject", reason: rejectionReason.trim() })}
                className="rounded-lg bg-danger-delta px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                {actionMutation.isPending ? "Rejecting…" : "Reject application"}
              </button>
            </div>
          </section>
        </div>
      )}
      {document && <DriverDocumentDialog document={document} onClose={() => setDocument(null)} />}
    </div>
  );
}

function DriverDocumentDialog({
  document,
  onClose,
}: {
  document: { driverId: number; kind: DocumentKind; label: string; uploadedAt: string | null };
  onClose: () => void;
}) {
  const query = useQuery({
    queryKey: ["admin", "driver-document", document.driverId, document.kind],
    queryFn: () => uploadsApi.getDriverDocument(document.driverId, document.kind),
    retry: false,
  });
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!query.data) return;
    const url = URL.createObjectURL(query.data);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [query.data]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation" onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="driver-document-title"
        className="relative max-h-[90vh] w-full max-w-2xl overflow-auto rounded-card border border-border-subtle bg-app p-4 shadow-frame"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 id="driver-document-title" className="text-base font-bold text-ink">{document.label}</h2>
          <button type="button" onClick={onClose} aria-label="Close document" className="rounded-md p-1 text-text-secondary hover:bg-surface">
            <X size={18} />
          </button>
        </div>
        {document.uploadedAt && (
          <p className="mb-3 text-[11px] text-text-muted">
            Submitted {formatDate(document.uploadedAt)}
          </p>
        )}
        {query.isPending ? (
          <p className="p-8 text-center text-sm text-text-muted">Loading private document…</p>
        ) : query.error ? (
          <div role="alert" className="p-8 text-center text-sm text-danger-delta">
            <p>{query.error.message}</p>
            <button type="button" onClick={() => void query.refetch()} className="mt-3 font-bold underline">Try again</button>
          </div>
        ) : objectUrl ? (
          <>
            <div className="mb-2 flex justify-end gap-2">
              <button type="button" onClick={() => setZoom((value) => Math.max(1, value - 0.25))} disabled={zoom <= 1} aria-label="Zoom out" className="rounded-md border border-border-subtle p-1.5 disabled:opacity-40"><Minus size={15} /></button>
              <span className="self-center text-[10px] text-text-muted">{Math.round(zoom * 100)}%</span>
              <button type="button" onClick={() => setZoom((value) => Math.min(3, value + 0.25))} disabled={zoom >= 3} aria-label="Zoom in" className="rounded-md border border-border-subtle p-1.5 disabled:opacity-40"><Plus size={15} /></button>
              <a href={objectUrl} download={`${document.kind}-${document.driverId}`} className="inline-flex items-center gap-1 rounded-md border border-border-subtle px-2 text-[10px] font-semibold">
                <Download size={13} /> Download
              </a>
            </div>
            <div className="max-h-[72vh] overflow-auto rounded-md bg-surface p-2">
              <img
                src={objectUrl}
                alt={document.label}
                style={{ transform: `scale(${zoom})`, transformOrigin: "top center" }}
                className="mx-auto max-h-[68vh] max-w-full rounded-md object-contain transition-transform"
              />
            </div>
          </>
        ) : (
          <p className="p-8 text-center text-sm text-text-muted">Preparing document preview…</p>
        )}
      </section>
    </div>
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDriverListPage(value: unknown): value is DriverListPage {
  if (!isRecord(value) || !Array.isArray(value.items)) return false;
  if (
    typeof value.page !== "number" ||
    typeof value.per_page !== "number" ||
    typeof value.total !== "number" ||
    typeof value.pages !== "number" ||
    typeof value.has_next !== "boolean" ||
    typeof value.has_prev !== "boolean"
  ) return false;
  return value.items.every(isDriver);
}

function isDriver(value: unknown): value is Driver {
  if (!isRecord(value)) return false;
  return typeof value.id === "number"
    && typeof value.full_name === "string"
    && isVerificationStatus(value.verification_status)
    && typeof value.total_trips === "number"
    && typeof value.total_earnings_cents === "number"
    && typeof value.created_at === "string";
}

function isVerificationStatus(value: unknown): value is DriverVerificationStatus {
  return typeof value === "string" && VERIFICATION_STATUSES.includes(value as DriverVerificationStatus);
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}
