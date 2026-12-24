import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, DesignThemeProvider, EmptyState, Input, Text, type ButtonIconProps, type DesignThemeOverrides } from '@bangmim/design-core';
import { colors, spacing } from '@bangmim/design-tokens';

const greenTheme: DesignThemeOverrides = {
  colors: { ink: '#183E36', muted: '#626E66', canvas: '#F6F7F2', subtle: '#E8EEE5', border: '#E1E5DD', primary: '#183E36', primaryPressed: '#285648' },
  typography: { button: 14, buttonWeight: '600' },
};

const purpleTheme: DesignThemeOverrides = {
  colors: { ink: '#2E2350', muted: '#665F7A', canvas: '#F8F6FC', subtle: '#E9E3F7', border: '#DDD5EE', primary: '#5B3FA8', primaryPressed: '#483188' },
};

function DotIcon({ color, size }: ButtonIconProps) {
  return <View style={{ borderColor: color, borderRadius: size, borderWidth: 3, height: size, width: size }} />;
}

function ThemeExample({ title, theme }: { title: string; theme: DesignThemeOverrides }) {
  return (
    <DesignThemeProvider theme={theme}>
      <View style={[styles.example, { backgroundColor: theme.colors?.canvas }]}>
        <Text style={styles.exampleTitle}>{title}</Text>
        <Card><Text>카드도 앱 색을 따릅니다.</Text></Card>
        <Button label="기본 버튼" icon={DotIcon} onPress={() => undefined} />
        <Button label="보조 버튼" variant="secondary" icon={DotIcon} onPress={() => undefined} />
        <Button label="작은 버튼" variant="plain" small icon={DotIcon} onPress={() => undefined} />
        <EmptyState title="아직 기록이 없습니다" />
      </View>
    </DesignThemeProvider>
  );
}

export default function Gallery() {
  const [lastAction, setLastAction] = useState('아직 버튼을 누르지 않았습니다.');

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.title}>Component Gallery</Text>
      <Text style={styles.description}>실제 Expo 런타임에서 공통 컴포넌트 상태를 확인합니다.</Text>
      <Text accessibilityLiveRegion="polite" style={styles.status}>{lastAction}</Text>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Button</Text>
        <Button label="기본 버튼" onPress={() => setLastAction('기본 버튼을 눌렀습니다.')} />
        <Button onPress={() => setLastAction('children 버튼을 눌렀습니다.')}>children 버튼</Button>
        <Button label="보조 버튼" variant="secondary" onPress={() => setLastAction('보조 버튼을 눌렀습니다.')} />
        <Button label="작은 버튼" variant="plain" small onPress={() => setLastAction('작은 버튼을 눌렀습니다.')} />
        <Button label="아이콘 버튼" icon={DotIcon} onPress={() => setLastAction('아이콘 버튼을 눌렀습니다.')} />
        <Button label="글자가 길어서 두 줄로 넘어가도 버튼 밖으로 나가지 않는 아이콘 버튼입니다" icon={DotIcon} onPress={() => undefined} />
        <Button label="비활성 버튼" disabled onPress={() => undefined} />
        <Button label="로딩 버튼" loading onPress={() => undefined} />
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Input</Text>
        <Text>금액 또는 메모</Text>
        <Input accessibilityLabel="금액 또는 메모" placeholder="금액이나 메모를 입력하세요" placeholderTextColor={colors.muted} />
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>Card</Text>
        <Card><Text>앱 화면에서 재사용할 수 있는 카드입니다.</Text></Card>
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>EmptyState</Text>
        <EmptyState accessible accessibilityLabel="아직 기록이 없습니다" title="아직 기록이 없습니다" />
      </View>

      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>앱별 테마</Text>
        <ThemeExample title="초록 테마" theme={greenTheme} />
        <ThemeExample title="보라 테마" theme={purpleTheme} />
      </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  content: { backgroundColor: colors.canvas, gap: spacing.lg, padding: spacing.xl },
  title: { fontSize: 28, fontWeight: '800' },
  description: { color: colors.muted },
  status: { color: colors.muted, minHeight: 24 },
  section: { gap: spacing.sm },
  example: { borderRadius: 18, gap: spacing.md, padding: spacing.lg },
  exampleTitle: { fontWeight: '700' },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: spacing.xs },
});

