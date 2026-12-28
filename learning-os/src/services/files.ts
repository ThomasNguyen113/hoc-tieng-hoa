import { Share } from 'react-native';

export const canPickFile = false;
export async function saveFile(name: string, _type: string, content: string): Promise<void> {
  await Share.share({ title: name, message: content });
}
export const pickFile = async (): Promise<string | null> => null;
