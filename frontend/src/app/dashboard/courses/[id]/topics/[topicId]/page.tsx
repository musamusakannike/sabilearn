import { redirect } from 'next/navigation';

export default async function TopicPage({ params }: { params: Promise<{ id: string; topicId: string }> }) {
  const { id, topicId } = await params;
  redirect(`/dashboard/courses/${id}/topics/${topicId}/learn`);
}
