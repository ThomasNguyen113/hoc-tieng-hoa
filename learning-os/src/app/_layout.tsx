import { BeVietnamPro_400Regular, BeVietnamPro_500Medium, BeVietnamPro_700Bold, BeVietnamPro_800ExtraBold, useFonts } from '@expo-google-fonts/be-vietnam-pro';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ReminderKeeper } from '../features/reminder-keeper';
import { Shell } from '../ui/shell';
import { AppProvider } from '../ui/store';
import { startOffline } from '../services/pwa';

startOffline();

export default function Layout() {
  const [isLoaded, problem] = useFonts({ BeVietnamPro_400Regular, BeVietnamPro_500Medium, BeVietnamPro_700Bold, BeVietnamPro_800ExtraBold });
  if (!isLoaded && !problem) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppProvider>
        <ReminderKeeper />
        <Shell><Slot /></Shell>
      </AppProvider>
    </SafeAreaProvider>
  );
}
