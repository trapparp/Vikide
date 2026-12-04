type ToastListener = ((msg: string) => void) | null;

let toastListener: ToastListener = null;

export function setToastListener(listener: ToastListener) {
  toastListener = listener;
}

export function showToast(msg: string) {
  toastListener?.(msg);
}
