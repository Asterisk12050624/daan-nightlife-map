import NightlifeMapLoader from '../components/NightlifeMapLoader';

export default function HomePage() {
  const feedbackEnabled = Boolean(process.env.FEEDBACK_REDIS_URL && process.env.FEEDBACK_REDIS_TOKEN &&
    (process.env.FEEDBACK_ADMIN_PASSWORD?.length ?? 0) >= 24);
  return <NightlifeMapLoader feedbackEnabled={feedbackEnabled} />;
}
