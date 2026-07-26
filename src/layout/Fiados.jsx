import { useState, useContext, useMemo } from "react";
import { FiadoContext } from "../context/FiadoContext";
import { useAccountCrud } from "../hooks/useAccountCrud";
import { AccountCard } from "../components/AccountCard";
import { TransactionForm } from "../components/TransactionForm";
import { FabButton } from "../components/FabButton";
import { EmptyState } from "../components/EmptyState";
import { SkeletonLoader } from "../components/SkeletonLoader";
import { BottomSheet } from "../components/BottomSheet";
import { Toast } from "../components/Toast";

export const Fiados = () => {
  const { accounts, transactions, loading, error, refreshData } =
    useContext(FiadoContext);

  const [selectedAccount, setSelectedAccount] = useState(null);
  const [filterType, setFilterType] = useState(null); // null = all, "client", "worker"

  const filteredAccounts = useMemo(() => {
    if (!filterType) return accounts;
    return accounts.filter((a) => a.type === filterType);
  }, [accounts, filterType]);

  // Hook for account creation (list view)
  const accountCrud = useAccountCrud("account", accounts, refreshData);

  // Hook for transaction creation (detail view)
  const transactionCrud = useAccountCrud(
    "transaction",
    transactions,
    refreshData
  );

  // Filter transactions for selected account
  // t.account may be populated object or string depending on backend populate
  const accountTransactions = useMemo(() => {
    if (!selectedAccount) return [];
    return transactions.filter((t) => {
      const accountId = typeof t.account === "object" ? t.account._id : t.account;
      return accountId === selectedAccount._id;
    });
  }, [transactions, selectedAccount]);

  // Account form state
  const [showAccountForm, setShowAccountForm] = useState(false);
  const [newAccountName, setNewAccountName] = useState("");
  const [newAccountType, setNewAccountType] = useState("client");

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    if (!newAccountName.trim()) return;
    await accountCrud.handleAdd({
      name: newAccountName.trim(),
      type: newAccountType,
    });
    if (!accountCrud.mutationError) {
      setNewAccountName("");
      setNewAccountType("client");
      setShowAccountForm(false);
    }
  };

  const handleAddTransaction = async (payload) => {
    await transactionCrud.handleAdd(payload);
  };

  // --- Detail View ---
  if (selectedAccount) {
    return (
      <div>
        {/* Back button + account info */}
        <div className="mb-4">
          <button
            onClick={() => setSelectedAccount(null)}
            className="text-[var(--color-primary)] font-semibold text-sm mb-3 flex items-center gap-1"
            type="button"
          >
            {"\u{2190}"} Volver
          </button>

          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <h2 className="text-xl font-bold text-[var(--color-text-primary)]">
              {selectedAccount.name}
            </h2>
            <span className="inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)] border border-[var(--color-border)]">
              {selectedAccount.type === "client" ? "Cliente" : "Trabajador"}
            </span>
            <p
              className={`mt-2 text-lg font-bold ${
                (selectedAccount.balance ?? 0) >= 0
                  ? "text-[var(--color-success)]"
                  : "text-[var(--color-error)]"
              }`}
            >
              {(selectedAccount.balance ?? 0) >= 0
                ? "Al día"
                : `Debe: $${Math.abs(selectedAccount.balance ?? 0).toFixed(2)}`}
            </p>
          </div>
        </div>

        {/* Transaction list */}
        <h3 className="text-sm font-semibold text-[var(--color-text-secondary)] mb-2">
          Movimientos
        </h3>

        {accountTransactions.length === 0 ? (
          <EmptyState
            emoji="📝"
            message="No hay movimientos registrados"
          />
        ) : (
          <div className="space-y-2">
            {accountTransactions.map((txn) => (
              <div
                key={txn._id}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 flex items-center justify-between"
              >
                <div>
                  <span
                    className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mr-2 ${
                      txn.type === "charge"
                        ? "bg-[var(--color-accent)]/10 text-[var(--color-accent)]"
                        : "bg-[var(--color-success)]/10 text-[var(--color-success)]"
                    }`}
                  >
                    {txn.type === "charge" ? "Fiado" : "Abono"}
                  </span>
                  {txn.description && (
                    <span className="text-sm text-[var(--color-text-secondary)]">
                      {txn.description}
                    </span>
                  )}
                </div>
                <div className="text-right shrink-0 ml-2">
                  <p
                    className={`font-bold text-sm ${
                      txn.type === "charge"
                        ? "text-[var(--color-error)]"
                        : "text-[var(--color-success)]"
                    }`}
                  >
                    {txn.type === "charge" ? "-" : "+"}$
                    {Math.abs(txn.amount).toFixed(2)}
                  </p>
                  <p className="text-[10px] text-[var(--color-text-disabled)]">
                    {new Date(txn.createdAt).toLocaleDateString("es-VE")}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* FAB to add transaction */}
        <FabButton
          onClick={() => transactionCrud.openAdd()}
          emoji="+"
        />

        {/* Transaction form sheet */}
        <TransactionForm
          isOpen={transactionCrud.showModal}
          onClose={() => transactionCrud.setShowModal(false)}
          onSubmit={handleAddTransaction}
          accountId={selectedAccount._id}
          isSubmitting={transactionCrud.showModal && !transactionCrud.mutationError === false}
        />

        {/* Error toast */}
        {transactionCrud.mutationError && (
          <Toast
            message={transactionCrud.mutationError}
            type="error"
            onDismiss={transactionCrud.clearError}
          />
        )}
      </div>
    );
  }

  // --- List View ---
  return (
    <div>
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-[var(--color-error)]/10 text-[var(--color-error)] text-sm font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <SkeletonLoader count={4} variant="list" />
      ) : accounts.length === 0 ? (
        <EmptyState
          emoji="💳"
          message="No hay cuentas registradas"
        />
      ) : (
        <>
          {/* Filter toggle */}
          <div className="flex rounded-xl border border-[var(--color-border)] overflow-hidden mb-4">
            <button
              type="button"
              onClick={() => setFilterType(null)}
              className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${
                filterType === null
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)]"
              }`}
            >
              Todos ({accounts.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType("client")}
              className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${
                filterType === "client"
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)]"
              }`}
            >
              Clientes ({accounts.filter((a) => a.type === "client").length})
            </button>
            <button
              type="button"
              onClick={() => setFilterType("worker")}
              className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${
                filterType === "worker"
                  ? "bg-[var(--color-primary)] text-white"
                  : "bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)]"
              }`}
            >
              Trabajadores ({accounts.filter((a) => a.type === "worker").length})
            </button>
          </div>

          <div className="space-y-3">
            {filteredAccounts.length === 0 ? (
              <EmptyState
                emoji="🔍"
                message={`No hay ${filterType === "client" ? "clientes" : "trabajadores"} registrados`}
              />
            ) : (
              filteredAccounts.map((account) => (
                <AccountCard
                  key={account._id}
                  account={account}
                  onClick={setSelectedAccount}
                />
              ))
            )}
          </div>
        </>
      )}

      {/* FAB to create account */}
      <FabButton onClick={() => setShowAccountForm(true)} emoji="+" />

      {/* Create account sheet */}
      <BottomSheet
        isOpen={showAccountForm}
        onClose={() => setShowAccountForm(false)}
        title="Nueva Cuenta"
      >
        <form onSubmit={handleCreateAccount} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
              Nombre
            </label>
            <input
              type="text"
              value={newAccountName}
              onChange={(e) => setNewAccountName(e.target.value)}
              placeholder="Nombre del cliente o trabajador"
              className="w-full px-4 py-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-alt)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-disabled)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 transition-colors min-h-[44px]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-1">
              Tipo
            </label>
            <div className="flex rounded-xl border border-[var(--color-border)] overflow-hidden">
              <button
                type="button"
                onClick={() => setNewAccountType("client")}
                className={`flex-1 py-3 text-sm font-semibold transition-colors ${
                  newAccountType === "client"
                    ? "bg-[var(--color-primary)] text-white"
                    : "bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)]"
                }`}
              >
                Cliente
              </button>
              <button
                type="button"
                onClick={() => setNewAccountType("worker")}
                className={`flex-1 py-3 text-sm font-semibold transition-colors ${
                  newAccountType === "worker"
                    ? "bg-[var(--color-primary)] text-white"
                    : "bg-[var(--color-surface-alt)] text-[var(--color-text-secondary)]"
                }`}
              >
                Trabajador
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={accountCrud.showModal}
            className="w-full py-3 rounded-xl bg-[var(--color-primary)] text-white font-bold text-sm active:scale-[0.98] transition-all min-h-[44px] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Crear Cuenta
          </button>
        </form>
      </BottomSheet>

      {/* Error toast */}
      {accountCrud.mutationError && (
        <Toast
          message={accountCrud.mutationError}
          type="error"
          onDismiss={accountCrud.clearError}
        />
      )}
    </div>
  );
};
