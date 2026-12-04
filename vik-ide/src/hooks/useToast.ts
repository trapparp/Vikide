import { useCallback, useEffect, useState } from 'react';
import { setToastListener } from '../lib/toast';

export function useToast() {
  const [toastMsg, setToastMsg] = useState('');
  const [showToastState, setShowToast] = useState(false);

  useEffect(() => {
    const handleToast = (msg: string) => {
      setToastMsg(msg);
      setShowToast(true);
    };

    setToastListener(handleToast);

    return () => {
      setToastListener(null);
    };
  }, []);

  const closeToast = useCallback(() => {
    setShowToast(false);
  }, []);

  return { toastMsg, showToast: showToastState, closeToast };
}
