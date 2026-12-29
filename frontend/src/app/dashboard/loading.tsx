import { Skeleton } from '@/components/app/States';

export default function DashboardLoading() {
  return (
    <div role="status" className="mx-auto w-full max-w-6xl pt-6 lg:pt-10">
      <span className="sr-only">Loading</span>
      <Skeleton className="h-11 w-72 max-w-full" />
      <Skeleton className="mt-8 h-72 rounded-md" />
    </div>
  );
}
