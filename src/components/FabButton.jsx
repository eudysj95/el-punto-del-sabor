import PropTypes from "prop-types";

/**
 * Fixed-position circular "+" button, positioned bottom-right above the nav bar.
 *
 * @param {function} onClick - Called when the button is tapped
 * @param {string} emoji - Optional emoji to show instead of "+"
 */
export function FabButton({ onClick, emoji = "+" }) {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-20 right-4 z-30 w-14 h-14 rounded-full bg-[var(--color-primary)] text-white text-2xl font-bold flex items-center justify-center shadow-lg active:scale-90 transition-transform"
      aria-label="Agregar"
      type="button"
    >
      {emoji}
    </button>
  );
}

FabButton.propTypes = {
  onClick: PropTypes.func.isRequired,
  emoji: PropTypes.string,
};
