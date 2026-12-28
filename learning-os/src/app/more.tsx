import { StyleSheet } from 'react-native';
import { Icon } from '../ui/icons';
import { Txt } from '../ui/kit';
import { LinkBox } from '../ui/link-box';
import { NAV, Screen } from '../ui/shell';
import { useApp } from '../ui/store';
import { color, space } from '../ui/theme';

export default function More() {
  const { t, b } = useApp();
  return (
    <Screen title={t('Tất cả các mục', 'All sections')}>
      {NAV.map((item) => (
        <LinkBox key={String(item.href)} href={item.href} style={styles.item}>
          <Icon name={item.icon} color={color.orange} />
          <Txt w="medium" style={{ flex: 1 }}>{b(item.label)}</Txt>
          <Icon name="next" size={18} color={color.muted} />
        </LinkBox>
      ))}
    </Screen>
  );
}
const styles = StyleSheet.create({ item: { flexDirection: 'row', alignItems: 'center', gap: space.m, minHeight: 56, paddingHorizontal: space.l, backgroundColor: color.white, borderRadius: 8, borderWidth: 1, borderColor: color.line } });
