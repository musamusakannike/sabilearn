import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';

/** The short address of a lesson, used by notifications. */
export default function ToLesson() {
  const { id, topicId } = useLocalSearchParams<{ id: string; topicId: string }>();
  return <Redirect href={{ pathname: '/course/[id]/topic/[topicId]/learn', params: { id, topicId } }} />;
}
