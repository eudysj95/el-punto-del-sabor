import { useState } from "react";
import PropTypes from "prop-types";
import { BottomSheet } from "./BottomSheet";

/**
 * BottomSheet form for adding a transaction (fiado or abono) to an account.
 * Client-side validation: amount is required and must be > 0.
 *
 * @param {boolean} isOpen - Whether the sheet is visible
 * @param {function} onClose - Called to close the sheet
 * @param {function} onSubmit - Called with payload on valid submit
 * @param {string} accountId - The account ID this transaction belongs to
 * @param {boolean} isSubmitting - Disables submit button during mutation
 */
export function TransactionForm({
  isOpen,
  onClose,
  onSubmit,
  accountId,
  isSubmitting = false,
}) {
  const today = new Date().toISOString().split("T")[0];

  const [type, setType] = useState("fiado");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(today);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Ingresá un monto válido");
      return;
    }

    // Map UI labels to backend enum values
    const backendType = type === "fiado" ? "charge" : "payment";
    onSubmit?.({
      account: accountId,
      type: backendType,
      amount: parsedAmount,
      description: description.trim(),
      date: date || today,
    });

    // Reset form
    setAmount("");
    setDescription("");
    setDate(today);
    setType("fiado");
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Nueva Transacción">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type toggle */}
        <div className="flex rounded-xl border border-[var(--color-border)] overflow-hidden">
          <button
            type="button"
            onClick={() => setType("fiado")}
            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
              type === "fiado"
                ? "bg-[var(--color-accent)] text-white"
                : "bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)]"
            }`}
          >
            {"\u{1F4B3}"} Fiado
          </button>
          <button
            type="button"
            onClick={() => setType("abono")}
            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
              type === "abono"
                ? "bg-[var(--color-success)] text-white"
                : "bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)]"
            }`}
          >
            {"\u{1F4B5}"} Abono
          </button>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
            Monto ($)
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] text-[var(--color-text-primary)] font-semibold placeholder:text-[var(--color-text-disabled)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-colors min-h-[44px]"
          />
          {error && (
            <p className="mt-1 text-sm text-[var(--color-error)]">{error}</p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
            Descripción (opcional)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej: Pan, torta..."
            className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-disabled)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-colors min-h-[44px]"
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
            Fecha
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-colors min-h-[44px]"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 rounded-xl bg-[var(--color-primary)] text-white font-bold text-sm active:scale-[0.98] transition-all min-h-[44px] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Guardando..." : "Registrar"}
        </button>
      </form>
    </BottomSheet>
  );
}

TransactionForm.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  accountId: PropTypes.string.isRequired,
  isSubmitting: PropTypes.bool,
};
