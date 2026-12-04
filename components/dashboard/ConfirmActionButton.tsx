"use client";

interface Props {
  action: () => Promise<void>;
  label: string;
  confirmText: string;
}

export default function ConfirmActionButton({ action, label, confirmText }: Props) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(confirmText)) e.preventDefault();
      }}
    >
      <button type="submit" className="text-red-600 hover:underline">
        {label}
      </button>
    </form>
  );
}