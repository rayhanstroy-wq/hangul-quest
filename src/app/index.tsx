import { Redirect } from 'expo-router';
import { useProgress } from '@/state/ProgressContext';

/** Sends first-time players to onboarding and everyone else home. */
export default function Index() {
  const { state } = useProgress();
  return <Redirect href={state.onboarded ? '/home' : '/onboarding'} />;
}
