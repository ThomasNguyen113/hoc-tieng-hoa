import { Pressable, StyleSheet } from 'react-native';
import { Row, Txt, interaction } from './kit';
import { useApp } from './store';
import { color, space } from './theme';

export function Stepper({ label, value, unit, step, min, max, onChange }: { label: string; value: number; unit: string; step: number; min: number; max: number; onChange: (value: number) => void }) {
  const { t } = useApp();
  return (
    <Row wrap={false} gap={space.m}>
      <Txt style={{ flex: 1 }}>{label}</Txt>
      <Pressable role="button" aria-label={`${t('Giảm', 'Less')}: ${label}`} disabled={value <= min} onPress={() => onChange(Math.max(min, value - step))} style={(s) => [styles.step, interaction(s)]}><Txt w="bold">−</Txt></Pressable>
      <Txt w="bold" live style={{ minWidth: 76, textAlign: 'center' }}>{value} {unit}</Txt>
      <Pressable role="button" aria-label={`${t('Tăng', 'More')}: ${label}`} disabled={value >= max} onPress={() => onChange(Math.min(max, value + step))} style={(s) => [styles.step, interaction(s)]}><Txt w="bold">+</Txt></Pressable>
    </Row>
  );
}

const styles = StyleSheet.create({
  step: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: color.navyTint },
});
