import { useEffect, useState } from 'react';

export default function useCollection(loader, fallback) {
  const [data, setData] = useState(fallback);

  useEffect(() => {
    let live = true;
    loader().then((result) => {
      if (live && result?.source === 'api' && Array.isArray(result.data)) {
        setData(result.data);
      }
    });
    return () => {
      live = false;
    };
  }, [loader]);

  return data;
}
