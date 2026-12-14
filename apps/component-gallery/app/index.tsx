import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, EmptyState, Input, Text } from '@bangmim/design-core';
import { colors, spacing } from '@bangmim/design-tokens';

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
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: spacing.xs },
});

