import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card } from '@/components/ui';
import { GOAL_LABEL } from '@/data/goals';
import type { GoalId } from '@/lib/progress';
import { colors, fonts, radius, spacing, type } from '@/theme';

/** Lets the player change the name and goal chosen during onboarding. */
export function EditProfile({
  name: savedName,
  goal: savedGoal,
  onSave,
  onCancel,
}: {
  name: string;
  goal: GoalId;
  onSave: (changes: { name: string; goal: GoalId }) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(savedName);
  const [goal, setGoal] = useState(savedGoal);

  return (
    <Card style={styles.card}>
      <Text style={type.subheading}>Your name</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Your name (optional)"
        placeholderTextColor={colors.muted}
        maxLength={24}
        autoCapitalize="words"
        returnKeyType="done"
        style={styles.input}
        accessibilityLabel="Your name"
      />
      <Text style={[type.subheading, { marginTop: spacing.sm }]}>Your goal</Text>
      {(Object.keys(GOAL_LABEL) as GoalId[]).map((id) => (
        <Pressable
          key={id}
          accessibilityRole="radio"
          accessibilityState={{ selected: goal === id }}
          onPress={() => setGoal(id)}
          style={[styles.goal, goal === id && styles.goalOn]}
        >
          <Text style={styles.goalText}>{GOAL_LABEL[id]}</Text>
        </Pressable>
      ))}
      <View style={styles.actions}>
        <Button label="Cancel" variant="ghost" size="md" style={styles.flex} onPress={onCancel} />
        <Button label="Save" size="md" style={styles.flex} onPress={() => onSave({ name: name.trim(), goal })} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { marginTop: spacing.lg, gap: spacing.sm },
  input: {
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.ink,
  },
  goal: { minHeight: 48, justifyContent: 'center', paddingHorizontal: spacing.lg, borderRadius: radius.md, borderWidth: 2, borderColor: colors.border },
  goalOn: { borderColor: colors.primary, backgroundColor: colors.lavender },
  goalText: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
