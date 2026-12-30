import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { TOUCH } from '@/theme';
import type { Course } from '@/lib/types';
import Avatar from '@/components/app/Avatar';
import { Body, Small, Strong, Subheading, TextLink } from '@/components/app/Text';

export default function AboutCourse({ course }: { course: Course }) {
  const [open, setOpen] = useState(false);
  const text = course.longDescription || course.description;
  const long = (text?.length ?? 0) > 320;
  return (
    <View style={styles.sections}>
      {text ? (
        <View>
          <Subheading>About</Subheading>
          <Body numberOfLines={long && !open ? 6 : undefined} style={styles.first}>
            {text}
          </Body>
          {long ? (
            <TextLink accessibilityRole="button" onPress={() => setOpen(!open)} style={styles.link}>
              {open ? 'Show less' : 'Read all'}
            </TextLink>
          ) : null}
        </View>
      ) : null}
      <Bullets title="What you will learn" items={course.whatYouWillLearn} />
      <Bullets title="Before you start" items={course.prerequisites} />
      {course.authors?.length ? (
        <View>
          <Subheading>{course.authors.length === 1 ? 'Written by' : 'Authors'}</Subheading>
          {course.authors.map((author) => (
            <View key={author.name} style={styles.author}>
              <Avatar person={author} size={44} />
              <View style={styles.fill}>
                <Strong>{author.name}</Strong>
                {author.role ? <Small>{author.role}</Small> : null}
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Bullets({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <View>
      <Subheading>{title}</Subheading>
      <View style={styles.first}>
        {items.map((item) => (
          <View key={item} style={styles.bullet}>
            <Strong aria-hidden>•</Strong>
            <Body style={styles.fill}>{item}</Body>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sections: { gap: 32, marginTop: 44 },
  first: { marginTop: 10 },
  link: { minHeight: TOUCH, paddingTop: 12, alignSelf: 'flex-start' },
  bullet: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  author: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
  fill: { flex: 1, minWidth: 0 },
});
