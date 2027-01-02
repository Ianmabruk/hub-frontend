import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Check, Clock3, FileCheck2, RefreshCw, ShieldCheck, Upload } from "lucide-react";
import { Link } from "react-router-dom";
import { driverApi } from "@/api/driver";
import { uploadsApi } from "@/api/uploads";
import { useAuthStore } from "@/state/authStore";

type DocumentKind = "passport_photo" | "licence_front" | "licence_back" | "vehicle_photo";

const DOCUMENTS: { kind: DocumentKind; label: string; required: boolean }[] = [
  { kind: "passport_photo", label: "Passport photo", required: true },
  { kind: "licence_front", label: "Driving licence — front", required: true },
  { kind: "licence_back", label: "Driving licence — back", required: false },
  { kind: "vehicle_photo", label: "Vehicle photo", required: true },
];

const REQUIRED_DOCUMENTS: DocumentKind[] = ["passport_photo", "licence_front", "vehicle_photo"];
const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface RegistrationForm {
  fullName: string;
  phoneNumber: string;
  age: string;
  vehiclePlate: string;
  vehicleCategory: string;
  vehicleId: string;
}

export function DriverVerificationScreen() {
  const queryClient = useQueryClient();
  const setDriver = useAuthStore((state) => state.setDriver);
  const [form, setForm] = useState<RegistrationForm>({
    fullName: "",
    phoneNumber: "",
    age: "",
    vehiclePlate: "",
    vehicleCategory: "",
    vehicleId: "",
  });
  const [consent, setConsent] = useState(false);
  const [uploadedLocally, setUploadedLocally] = useState<Set<DocumentKind>>(() => new Set());
  const [fileError, setFileError] = useState<string | null>(null);

  const profile = useQuery({
    queryKey: ["driver", "profile"],
    queryFn: () => driverApi.profile(),
    staleTime: 30_000,
  });
  const verification = useQuery({
    queryKey: ["driver", "verification"],
    queryFn: () => driverApi.verification(),
    staleTime: 15_000,
    refetchInterval: (query) =>
      ["pending", "pending_verification"].includes(query.state.data?.verification_status || "") ? 15_000 : false,
  });
  const vehicles = useQuery({
    queryKey: ["vehicles", "catalog"],
    queryFn: () => driverApi.vehicles(),
    staleTime: 60_000,
  });

  const driver = profile.data?.driver ?? null;
  useEffect(() => {
    if (driver) setDriver(driver);
  }, [driver, setDriver]);
  useEffect(() => {
    if (!driver) return;
    setForm((current) => ({
      fullName: current.fullName || driver.full_name || "",
      phoneNumber: current.phoneNumber || driver.phone_number || "",
      age: current.age || (driver.age == null ? "" : String(driver.age)),
      vehiclePlate: current.vehiclePlate || driver.vehicle_plate || "",
      vehicleCategory: current.vehicleCategory || driver.vehicle_category || "",
      vehicleId: current.vehicleId || (driver.vehicle_id == null ? "" : String(driver.vehicle_id)),
    }));
  }, [driver]);

  const documentUpload = useMutation({
    mutationFn: ({ kind, file }: { kind: DocumentKind; file: File }) =>
      uploadsApi.driverDocument(kind, file),
    onSuccess: async (_result, variables) => {
      setUploadedLocally((current) => new Set(current).add(variables.kind));
      setFileError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["driver", "profile"] }),
        queryClient.invalidateQueries({ queryKey: ["driver", "verification"] }),
      ]);
    },
  });
  const registration = useMutation({
    mutationFn: () => driverApi.submitRegistration({
      full_name: form.fullName.trim(),
      phone_number: form.phoneNumber.trim(),
      age: Number(form.age),
      vehicle_plate: form.vehiclePlate.trim(),
      vehicle_category: form.vehicleCategory.trim() || undefined,
      vehicle_id: form.vehicleId ? Number(form.vehicleId) : undefined,
      consent: true,
    }),
    onSuccess: async (result) => {
      setDriver(result.driver);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["driver", "profile"] }),
        queryClient.invalidateQueries({ queryKey: ["driver", "verification"] }),
      ]);
    },
  });

  const isLoading = profile.isPending || verification.isPending || vehicles.isPending;
  if (isLoading) {
    return (
      <div className="mx-auto max-w-[760px] space-y-4 px-4 py-6" aria-busy="true">
        <div className="h-8 w-52 animate-pulse rounded-xl bg-[#ECEEF2]" />
        <div className="h-52 animate-pulse rounded-[22px] bg-[#ECEEF2]" />
        <p className="sr-only">Loading verification details</p>
      </div>
    );
  }

  const retry = () => {
    void Promise.all([profile.refetch(), verification.refetch()]);
  };
  if (profile.error || !driver) {
    return (
      <section className="mx-auto max-w-[760px] px-4 py-6">
        <div role="alert" className="rounded-[20px] border border-red-100 bg-red-50 p-4 text-sm text-red-700">
          <p>{profile.error?.message || "A driver profile could not be found for this account."}</p>
          <button type="button" onClick={retry} className="mt-3 inline-flex items-center gap-2 font-bold">
            <RefreshCw size={15} /> Try again
          </button>
        </div>
      </section>
    );
  }

  const status = verification.data?.verification_status ?? driver.verification_status;
  const uploaded = (kind: DocumentKind) =>
    Boolean(driver.documents_submitted?.[kind] || uploadedLocally.has(kind));
  const requiredDocumentsUploaded = REQUIRED_DOCUMENTS.every(uploaded);

  const handleFile = (kind: DocumentKind, event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setFileError("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_DOCUMENT_BYTES) {
      setFileError("Each image must be 10 MB or smaller.");
      return;
    }
    setFileError(null);
    documentUpload.mutate({ kind, file });
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    registration.mutate();
  };

  if (status === "approved" || status === "suspended" || status === "pending_verification" || status === "pending") {
    const approved = status === "approved";
    const suspended = status === "suspended";
    return (
      <main className="mx-auto max-w-[760px] space-y-4 px-4 py-6 md:px-8">
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A06C11]">Driver account</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#111315]">Driver verification</h1>
        </header>
        {verification.error && <RequestError message={verification.error.message} onRetry={retry} />}
        <section className="rounded-[22px] border border-[#ECEEF2] bg-white p-5 shadow-[0_5px_18px_rgba(17,19,21,0.04)]">
          <div className="flex items-start gap-3">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${approved ? "bg-green-50 text-green-700" : "bg-[#FFF3D9] text-[#A06C11]"}`}>
              {approved ? <ShieldCheck size={21} /> : suspended ? <AlertCircle size={21} /> : <Clock3 size={21} />}
            </span>
            <div>
              <h2 className="text-base font-extrabold text-[#111315]">
                {approved ? "Your account is verified" : suspended ? "Your account is suspended" : "Your application is under review"}
              </h2>
              <p className="mt-1 text-sm leading-6 text-[#737B86]">
                {approved
                  ? "You can now accept delivery requests."
                  : suspended
                    ? "Contact Driver's Hub support if you need help with your account."
                    : "We’ll update your account when the review is complete."}
              </p>
            </div>
          </div>
          {driver.verification_reviewed_at && (
            <p className="mt-4 text-xs text-[#737B86]">
              Reviewed {new Date(driver.verification_reviewed_at).toLocaleDateString()}
            </p>
          )}
          {approved && (
            <Link to="/home" className="brand-btn mt-5 inline-flex w-full justify-center">
              Go to dashboard
            </Link>
          )}
        </section>
      </main>
    );
  }

  const setField = (field: keyof RegistrationForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <main className="mx-auto max-w-[760px] space-y-4 px-4 py-6 md:px-8">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A06C11]">Driver account</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#111315]">Driver verification</h1>
        <p className="mt-2 text-sm leading-6 text-[#737B86]">
          Submit your details and required documents for review before accepting delivery requests.
        </p>
      </header>
      {verification.error && <RequestError message={verification.error.message} onRetry={retry} />}
      {status === "rejected" && (
        <div role="status" className="rounded-[16px] border border-red-100 bg-red-50 p-3 text-sm text-red-700">
          <p>Your previous application was not approved. You can update your details and submit it again.</p>
          {driver.verification_rejection_reason && (
            <p className="mt-2"><strong>Reason:</strong> {driver.verification_rejection_reason}</p>
          )}
        </div>
      )}
      <form onSubmit={submit} className="space-y-4 rounded-[22px] border border-[#ECEEF2] bg-white p-4 shadow-[0_5px_18px_rgba(17,19,21,0.04)] sm:p-5">
        <section className="grid gap-3 sm:grid-cols-2">
          <Field label="Full legal name">
            <input
              className="input-field"
              autoComplete="name"
              required
              minLength={2}
              maxLength={255}
              value={form.fullName}
              onChange={(event) => setField("fullName", event.target.value)}
            />
          </Field>
          <Field label="Phone number">
            <input
              className="input-field"
              type="tel"
              autoComplete="tel"
              required
              value={form.phoneNumber}
              onChange={(event) => setField("phoneNumber", event.target.value)}
            />
          </Field>
          <Field label="Age">
            <input
              className="input-field"
              type="number"
              min={18}
              required
              value={form.age}
              onChange={(event) => setField("age", event.target.value)}
            />
          </Field>
          <Field label="Vehicle number plate">
            <input
              className="input-field"
              required
              maxLength={50}
              value={form.vehiclePlate}
              onChange={(event) => setField("vehiclePlate", event.target.value)}
            />
          </Field>
          <Field label="Vehicle category">
            <select
              className="input-field"
              required
              value={form.vehicleCategory}
              onChange={(event) => {
                const vehicleCategory = event.target.value;
                const selected = vehicles.data?.items.find((vehicle) => vehicle.vehicle_type === vehicleCategory);
                setForm((current) => ({
                  ...current,
                  vehicleCategory,
                  vehicleId: selected ? String(selected.id) : "",
                }));
              }}
            >
              <option value="">Choose a vehicle</option>
              {vehicles.data?.items.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.vehicle_type}>
                  {vehicle.display_name} · up to {vehicle.cargo_capacity_kg.toLocaleString("en-KE")} kg
                </option>
              ))}
            </select>
            {vehicles.error && (
              <p role="alert" className="mt-1 text-xs text-red-700">
                Vehicle catalog could not be loaded.
                <button type="button" className="ml-2 font-bold" onClick={() => void vehicles.refetch()}>
                  Retry
                </button>
              </p>
            )}
            {vehicles.data && vehicles.data.items.length === 0 && (
              <p role="status" className="mt-1 text-xs text-[#737B86]">No vehicles are currently available.</p>
            )}
          </Field>
        </section>

        <section aria-labelledby="documents-heading">
          <h2 id="documents-heading" className="mb-2 text-sm font-bold text-[#111315]">Verification documents</h2>
          <div className="space-y-2">
            {DOCUMENTS.map(({ kind, label, required }) => {
              const isUploaded = uploaded(kind);
              const isUploading = documentUpload.isPending && documentUpload.variables?.kind === kind;
              return (
                <label key={kind} className="flex flex-wrap items-center gap-3 rounded-[15px] border border-[#ECEEF2] bg-[#F8F9FB] p-3">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-full ${isUploaded ? "bg-green-50 text-green-700" : "bg-white text-[#737B86]"}`}>
                    {isUploaded ? <Check size={17} /> : <Upload size={16} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-[#111315]">{label}{required ? " · Required" : " · Optional"}</span>
                    <span className="mt-0.5 block text-[10px] text-[#737B86]">
                      {isUploading ? "Uploading…" : isUploaded ? "Uploaded securely" : "JPEG, PNG, or WebP · Up to 10 MB"}
                    </span>
                  </span>
                  <input
                    className="max-w-full text-xs text-[#515965] file:mr-2 file:rounded-lg file:border-0 file:bg-white file:px-2.5 file:py-1.5 file:text-[10px] file:font-bold"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label={`Upload ${label.toLowerCase()}`}
                    disabled={documentUpload.isPending}
                    onChange={(event) => handleFile(kind, event)}
                  />
                </label>
              );
            })}
          </div>
          {fileError && <p role="alert" className="mt-2 text-xs text-red-700">{fileError}</p>}
          {documentUpload.error && <p role="alert" className="mt-2 text-xs text-red-700">{documentUpload.error.message}</p>}
        </section>

        <label className="flex items-start gap-2 text-xs leading-5 text-[#515965]">
          <input
            type="checkbox"
            required
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-1 accent-[#F5A623]"
          />
          I confirm these details are accurate and consent to their use for driver verification.
        </label>
        <button
          type="submit"
          disabled={!requiredDocumentsUploaded || !consent || !form.vehicleId || registration.isPending || documentUpload.isPending}
          className="brand-btn w-full disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FileCheck2 size={16} />
          {registration.isPending ? "Submitting…" : "Submit for verification"}
        </button>
        {registration.error && <p role="alert" className="text-center text-xs text-red-700">{registration.error.message}</p>}
        {registration.isSuccess && <p role="status" className="text-center text-xs text-green-700">Application submitted for review.</p>}
      </form>
    </main>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-semibold text-[#68707C]">{label}</span>
      {children}
    </label>
  );
}

function RequestError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-red-100 bg-red-50 p-3 text-sm text-red-700">
      <span className="flex items-start gap-2"><AlertCircle size={16} className="mt-0.5 shrink-0" />{message}</span>
      <button type="button" onClick={onRetry} className="inline-flex items-center gap-1.5 text-xs font-bold">
        <RefreshCw size={14} /> Retry
      </button>
    </div>
  );
}
