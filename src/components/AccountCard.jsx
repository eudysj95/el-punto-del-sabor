import PropTypes from "prop-types";

/**
 * Card displaying an account name, type badge, and balance.
 * Balance is green (≥ 0, "Al día") or red (< 0, "Debe: $X").
 *
 * @param {object} account - Account object with name, type, balance
 * @param {function} onClick - Called when card is tapped (navigate to detail)
 */
export function AccountCard({ account, onClick }) {
  const { name, type, balance = 0 } = account;
  const isPositive = balance >= 0;

  return (
    <button
      onClick={() => onClick?.(account)}
      className="w-full text-left rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 hover:shadow-md hover:-translate-y-0.5 transition-all active:scale-[0.98]"
      type="button"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-[var(--color-text-primary)] truncate">
            {name}
          </h3>
          <span className="inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)] border border-[var(--color-border)]">
            {type === "client" ? "Cliente" : "Trabajador"}
          </span>
        </div>

        <div className="text-right ml-3 shrink-0">
          <p
            className={`text-lg font-bold ${
              isPositive
                ? "text-[var(--color-success)]"
                : "text-[var(--color-error)]"
            }`}
          >
            {isPositive ? "Al día" : `Debe: $${Math.abs(balance).toFixed(2)}`}
          </p>
        </div>
      </div>
    </button>
  );
}

AccountCard.propTypes = {
  account: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    type: PropTypes.oneOf(["client", "worker"]).isRequired,
    balance: PropTypes.number,
  }).isRequired,
  onClick: PropTypes.func,
};
