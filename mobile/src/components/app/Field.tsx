import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { color, font, radius, TOUCH } from '@/theme';
import { Small, Strong } from './Text';

interface FieldProps extends TextInputProps {
  label: string;
  hint?: string;
  error?: string;
  /** Hides what is typed, with a button to show it. */
  password?: boolean;
  ref?: React.Ref<TextInput>;
}

export default function Field({ label, hint, error, password, multiline, style, onFocus, onBlur, editable = true, ref, ...rest }: FieldProps) {
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  return (
    <View style={styles.wrap}>
      <Strong>{label}</Strong>
      {hint ? <Small>{hint}</Small> : null}
      <View style={[styles.box, focused && styles.focused, Boolean(error) && styles.wrong, !editable && styles.off]}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={error || hint}
          placeholderTextColor={color.ink500}
          editable={editable}
          multiline={multiline}
          secureTextEntry={password && !shown}
          {...rest}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, multiline && styles.area, style]}
        />
        {password ? (
          <Pressable accessibilityRole="button" accessibilityLabel={shown ? 'Hide password' : 'Show password'} onPress={() => setShown(!shown)} style={styles.toggle}>
            <Strong>{shown ? 'Hide' : 'Show'}</Strong>
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Small tone="danger" accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Small>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  box: {
    minHeight: TOUCH + 4,
    flexDirection: 'row',
    borderWidth: 1.5,
    borderColor: color.ink500,
    borderRadius: radius.control,
    backgroundColor: color.card,
  },
  focused: { borderColor: color.violet, borderWidth: 2.5, margin: -1 },
  wrong: { borderColor: color.danger },
  off: { backgroundColor: color.sunken },
  // The box shows focus, so the browser's own ring inside it would be a second one.
  input: { flex: 1, minWidth: 0, paddingHorizontal: 14, paddingVertical: 12, fontFamily: font.text, fontSize: 17, color: color.ink900, ...({ outlineStyle: 'none' } as object) },
  area: { minHeight: 140, textAlignVertical: 'top', lineHeight: 24 },
  toggle: { minWidth: 64, alignItems: 'center', justifyContent: 'center' },
  error: { fontFamily: font.medium },
});
