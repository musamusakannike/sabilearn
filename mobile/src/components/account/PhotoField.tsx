import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as haptics from '@/lib/haptics';
import { useAuthStore } from '@/store/auth.store';
import Avatar from '@/components/app/Avatar';
import Button from '@/components/app/Button';
import { Problem } from '@/components/app/States';

const TYPES: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic' };
const OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 };

function toForm(asset: ImagePicker.ImagePickerAsset): FormData {
  const form = new FormData();
  if (asset.file) {
    form.append('avatar', asset.file, asset.file.name);
    return form;
  }
  // Go by the saved file: the name can still carry the original's extension.
  const found = asset.uri.split('?')[0].split('.').pop()?.toLowerCase() ?? '';
  const extension = TYPES[found] ? found : 'jpg';
  const uri = Platform.OS === 'ios' ? asset.uri.replace('file://', '') : asset.uri;
  // React Native sends the file at this address. The browser types do not know about that.
  form.append('avatar', { uri, name: `avatar.${extension}`, type: TYPES[extension] } as unknown as Blob);
  return form;
}

/** The photo, with a button for each way to change it. */
export default function PhotoField() {
  const { user, uploadAvatar } = useAuthStore();
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState('');

  const send = async (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled || !result.assets[0]) return;
    setSending(true);
    const answer = await uploadAvatar(toForm(result.assets[0]));
    setSending(false);
    if (answer.success) return haptics.success();
    haptics.error();
    setProblem(answer.error || 'The photo was not uploaded. Please try again.');
  };

  const choose = async () => {
    setProblem('');
    try {
      // The system picker shows only what is picked, so it needs no permission.
      await send(await ImagePicker.launchImageLibraryAsync(OPTIONS));
    } catch {
      setSending(false);
      setProblem('Your photos did not open. Please try again.');
    }
  };

  const take = async () => {
    setProblem('');
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) return setProblem('SabiLearn may not use the camera. Allow it in your phone settings, or choose a photo you already have.');
      await send(await ImagePicker.launchCameraAsync(OPTIONS));
    } catch {
      setSending(false);
      setProblem('The camera did not open. Try again, or choose a photo you already have.');
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Avatar person={user} size={88} />
        <View style={styles.buttons}>
          <Button kind="outline" busy={sending && 'Uploading'} onPress={() => void choose()}>
            Choose a photo
          </Button>
          {Platform.OS !== 'web' ? (
            <Button kind="outline" disabled={sending} onPress={() => void take()}>
              Take a photo
            </Button>
          ) : null}
        </View>
      </View>
      <Problem>{problem}</Problem>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  buttons: { flex: 1, gap: 10 },
});
