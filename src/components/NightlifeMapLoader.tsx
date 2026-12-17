'use client';

import dynamic from 'next/dynamic';

const NightlifeMapClient = dynamic(() => import('./NightlifeMapClient'), {
  ssr: false,
  loading: () => (
    <div className="map-boot-shell" role="status" aria-live="polite">
      <div className="map-boot-card">
        <div className="spinner" aria-hidden="true" />
        <h1>台北大安・深夜享樂地圖</h1>
        <p>正在啟動深夜互動地圖與後端定位授權狀態…</p>
      </div>
    </div>
  ),
});

export default function NightlifeMapLoader({ feedbackEnabled }: { feedbackEnabled: boolean }) {
  return <NightlifeMapClient feedbackEnabled={feedbackEnabled} />;
}
