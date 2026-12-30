import React from 'react';
import { Redirect, useLocalSearchParams } from 'expo-router';

/** Old addresses under a course, such as its flashcards, open the course. */
export default function ToCourse() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Redirect href={{ pathname: '/course/[id]', params: { id } }} />;
}
