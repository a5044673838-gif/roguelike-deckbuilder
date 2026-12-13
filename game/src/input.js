// Keyboard controls, mapped onto the same actions mouse clicks dispatch.
export function bindKeyboard(dispatch) {
  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key >= '1' && key <= '9') dispatch('number', Number(key));
    else if (key === ' ' || key === 'e' || key === 'E') { event.preventDefault(); dispatch('end-turn'); }
    else if (key === 'Enter') dispatch('confirm');
    else if (key === 'ArrowLeft' || key === 'ArrowUp') dispatch('target-prev');
    else if (key === 'ArrowRight' || key === 'ArrowDown') dispatch('target-next');
    else if (key === 's' || key === 'S') dispatch('skip-reward');
    else if (key === 'r' || key === 'R') dispatch('restart');
  });
}
export function bindClicks(root, dispatch) {
  root.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    dispatch(button.dataset.action, button.dataset);
  });
}
