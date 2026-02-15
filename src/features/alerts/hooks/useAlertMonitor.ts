import { useEffect, useRef } from 'react';
import { useAlertStore } from '@/shared/stores/alertStore';
import { useWatchlistStore } from '@/shared/stores/watchlistStore';

export function useAlertMonitor() {
  const { alerts, triggerAlert } = useAlertStore();
  const prices = useWatchlistStore((s) => s.prices);
  const notifiedRef = useRef(new Set<string>());

  useEffect(() => {
    for (const alert of alerts) {
      if (alert.triggered) continue;
      if (notifiedRef.current.has(alert.id)) continue;

      const priceData = prices.get(alert.symbol);
      if (!priceData) continue;

      const currentPrice = parseFloat(priceData.price);
      let shouldTrigger = false;

      switch (alert.condition) {
        case 'above':
          shouldTrigger = currentPrice >= alert.price;
          break;
        case 'below':
          shouldTrigger = currentPrice <= alert.price;
          break;
        case 'cross':
          shouldTrigger = Math.abs(currentPrice - alert.price) / alert.price < 0.001;
          break;
      }

      if (shouldTrigger) {
        notifiedRef.current.add(alert.id);
        triggerAlert(alert.id);
        sendNotification(alert.symbol, alert.condition, alert.price, currentPrice, alert.message);
      }
    }
  }, [alerts, prices, triggerAlert]);
}

function sendNotification(
  symbol: string,
  condition: string,
  targetPrice: number,
  currentPrice: number,
  message?: string,
) {
  const title = `Alert: ${symbol}`;
  const body = message || `Price ${condition} ${targetPrice} (current: ${currentPrice})`;

  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body });
  } else if ('Notification' in window && Notification.permission !== 'denied') {
    Notification.requestPermission().then((perm) => {
      if (perm === 'granted') {
        new Notification(title, { body });
      }
    });
  }
}
