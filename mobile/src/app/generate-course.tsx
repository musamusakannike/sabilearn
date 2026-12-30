import React from 'react';
import Screen from '@/components/app/Screen';
import StudyStudio from '@/components/study/StudyStudio';

export default function MakeCourseScreen() {
  return (
    <Screen back="/(tabs)/courses" title="Make a course" lede="Lessons from your notes, with a quiz in each one.">
      <StudyStudio kind="course" />
    </Screen>
  );
}
