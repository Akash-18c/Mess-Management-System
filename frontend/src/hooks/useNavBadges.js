import { useEffect, useState } from 'react';
import api from '../api';

// Returns a set of route paths that should show a red badge dot
// based on unread notification categories
export default function useNavBadges() {
  const [badges, setBadges] = useState({});

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/notifications');
        const unread = data.filter(n => !n.isRead);
        const map = {};
        unread.forEach(n => {
          if (n.category === 'expense')  map.expense  = true;
          if (n.category === 'payment')  map.payment  = true;
          if (n.category === 'bill')     map.bill     = true;
          if (n.category === 'meal')     map.meal     = true;
          if (n.category === 'notice')   map.notice   = true;
        });
        setBadges(map);
      } catch { }
    };
    fetch();
    const t = setInterval(fetch, 30000);
    return () => clearInterval(t);
  }, []);

  return badges;
}
