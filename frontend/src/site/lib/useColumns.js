import { useEffect, useState } from 'react';

const count = () => (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);

/** 3 / 2 / 1 masonry columns depending on width. */
export const useColumns = () => {
  const [n, setN] = useState(count);
  useEffect(() => {
    const on = () => setN(count());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return n;
};
