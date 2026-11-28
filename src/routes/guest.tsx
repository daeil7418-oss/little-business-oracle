import { createFileRoute } from '@tanstack/react-router';
import { GuestProvider } from '@/components/guest/guest-context';
import { GuestShell } from '@/components/guest/guest-shell';
export const Route = createFileRoute('/guest')({ component: () => <GuestProvider><GuestShell /></GuestProvider> });
