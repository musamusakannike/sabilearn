import React from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import Screen from '@/components/app/Screen';
import { Body, TextLink } from '@/components/app/Text';

/** Terms and privacy. The words are the website's: change both together. */
export default function LegalScreen({ title, paragraphs, contact }: { title: string; paragraphs: string[]; contact?: boolean }) {
  return (
    <Screen back="/profile" title={title}>
      <View style={styles.text}>
        {paragraphs.map((paragraph) => (
          <Body key={paragraph}>{paragraph}</Body>
        ))}
        {contact ? (
          <Body>
            Questions about this policy can be sent to <TextLink onPress={() => void Linking.openURL('mailto:info@sabilearn.online')}>info@sabilearn.online</TextLink>.
          </Body>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ text: { gap: 16 } });
