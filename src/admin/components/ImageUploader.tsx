export function ImageUploader({ onChange, accept = "image/*,.pdf" }: { onChange: (file: File) => void; accept?: string }) {
  return (
    <label className="block">
      <input type="file" accept={accept} className="sr-only" onChange={(e) => {
        const f = e.target.files?.[0];
        if (f) onChange(f);
      }} />
      <div className="border border-dashed border-border-subtle rounded-card p-4 text-center text-text-muted hover:border-brand-primary transition cursor-pointer">
        Click to upload
      </div>
    </label>
  );
}
