import React from 'react';
import { StyleSheet, View } from 'react-native';
import Button from '@/components/app/Button';
import Choice from '@/components/app/Choice';
import Sheet from '@/components/app/Sheet';

export interface Filters {
  category: string;
  level: string;
}

export const NO_FILTERS: Filters = { category: 'all', level: 'all' };

const LEVELS = [
  { value: 'all', label: 'Any level' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

/** Topic and level. The list behind it changes at once, so the button only closes the sheet. */
export default function FilterSheet({ open, onClose, filters, onChange, categories, count }: { open: boolean; onClose: () => void; filters: Filters; onChange: (next: Filters) => void; categories: string[]; count: number }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filter courses"
      footer={
        <>
          <Button onPress={onClose}>{`Show ${count} ${count === 1 ? 'course' : 'courses'}`}</Button>
          <Button kind="outline" onPress={() => onChange(NO_FILTERS)}>
            Clear
          </Button>
        </>
      }
    >
      <View style={styles.body}>
        <Choice label="Level" value={filters.level} onChange={(level) => onChange({ ...filters, level })} items={LEVELS} />
        {categories.length > 1 ? (
          <Choice
            label="Topic"
            value={filters.category}
            onChange={(category) => onChange({ ...filters, category })}
            items={[{ value: 'all', label: 'Every topic' }, ...categories.map((name) => ({ value: name, label: name }))]}
          />
        ) : null}
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({ body: { gap: 24, paddingBottom: 8 } });
