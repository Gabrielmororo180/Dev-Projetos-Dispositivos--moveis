import { Pressable, Text, View } from 'react-native';

import { currentMonth, formatMonthLabel, nextMonth, previousMonth } from '@/utils/date';

interface MonthSwitcherProps {
  month: string; // YYYY-MM
  onChange: (month: string) => void;
}

interface StepButtonProps {
  label: string;
  disabled?: boolean;
  onPress: () => void;
}

function StepButton({ label, disabled = false, onPress }: StepButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={`rounded-lg border border-slate-200 bg-white px-3 py-2 active:bg-slate-50 ${
        disabled ? 'opacity-40' : ''
      }`}
    >
      <Text className="text-sm font-medium text-brand">{label}</Text>
    </Pressable>
  );
}

// Navegação mês a mês; não avança além do mês atual porque o app só registra o que já aconteceu.
export function MonthSwitcher({ month, onChange }: MonthSwitcherProps) {
  return (
    <View className="flex-row items-center justify-between gap-2">
      <StepButton label="Anterior" onPress={() => onChange(previousMonth(month))} />
      <Text className="flex-1 text-center text-lg font-bold text-slate-800">
        {formatMonthLabel(month)}
      </Text>
      <StepButton
        label="Próximo"
        disabled={month >= currentMonth()}
        onPress={() => onChange(nextMonth(month))}
      />
    </View>
  );
}
