import { useRef } from "react";
import { toast, type Id } from "react-toastify";

export function useAuthFeedback() {
  const notification = useRef<Id | null>(null);

  function clearFeedback() {
    if (notification.current === null) return;
    toast.clearWaitingQueue();
    toast.dismiss(notification.current);
    notification.current = null;
  }

  function showError(message: string) {
    const id = notification.current;
    if (id !== null && toast.isActive(id)) return;
    clearFeedback();
    notification.current = toast.error(message);
  }

  function showSuccess(message: string) {
    clearFeedback();
    toast.success(message);
  }

  return { clearFeedback, showError, showSuccess };
}
