// src/components/card-detail-modal.tsx
// The sheet that slides up when you tap a card: big image, treatment buttons,
// the price for the chosen treatment, and the 3-month chart.

import { useEffect, useState } from 'react';
import { Dimensions, Image, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Sparkline } from '@/components/sparkline';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import {
  FINISH_LABELS,
  HISTORY_IS_SAMPLE,
  availableFinishes,
  cardImage,
  formatUsd,
  getPriceHistory,
  priceFor,
  type Finish,
} from '@/price-data';
import { useTheme } from '@/hooks/use-theme';
import type { ScryfallCard } from '@/types';

type Props = {
  card: ScryfallCard | null; // null = sheet is closed
  onClose: () => void;
};

const CHART_WIDTH = Dimensions.get('window').width - Spacing.four * 2 - 32;

export function CardDetailModal({ card, onClose }: Props) {
  const theme = useTheme();
  const [finish, setFinish] = useState<Finish>('nonfoil');

  // Each time a different card opens, start on its first treatment.
  useEffect(() => {
    if (card) setFinish(availableFinishes(card)[0]);
  }, [card]);

  if (!card) return null;

  const image = cardImage(card, 'large');
  const price = priceFor(card, finish);
  const history = getPriceHistory(card, finish);
  const rising = history ? history[history.length - 1] >= history[0] : true;

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}>
      <ThemedView style={styles.container}>
        <Pressable onPress={onClose} hitSlop={12} style={styles.close}>
          <ThemedText themeColor="accent" style={styles.closeText}>
            Done
          </ThemedText>
        </Pressable>

        <ScrollView contentContainerStyle={styles.content}>
          {image ? (
            <Image source={{ uri: image }} style={styles.image} />
          ) : (
            <View style={[styles.image, { backgroundColor: theme.backgroundSelected }]} />
          )}

          <ThemedText type="subtitle" style={styles.center}>
            {card.name}
          </ThemedText>
          <ThemedText themeColor="textSecondary" style={styles.center}>
            {card.set_name} · #{card.collector_number}
          </ThemedText>

          <View style={styles.finishRow}>
            {availableFinishes(card).map((f) => {
              const selected = f === finish;
              return (
                <Pressable
                  key={f}
                  onPress={() => setFinish(f)}
                  style={[
                    styles.finishButton,
                    {
                      backgroundColor: selected ? theme.accent : theme.backgroundElement,
                      borderColor: selected ? theme.accent : theme.backgroundSelected,
                    },
                  ]}>
                  <ThemedText
                    type="smallBold"
                    style={{ color: selected ? theme.background : theme.text }}>
                    {FINISH_LABELS[f]}
                  </ThemedText>
                  <ThemedText
                    type="small"
                    style={{ color: selected ? theme.background : theme.textSecondary }}>
                    {formatUsd(priceFor(card, f))}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          <ThemedView
            type="backgroundElement"
            style={[styles.chartCard, { borderColor: theme.backgroundSelected }]}>
            <ThemedText type="subtitle">{formatUsd(price)}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Last 3 months{HISTORY_IS_SAMPLE ? ' · sample data' : ''}
            </ThemedText>
            {history ? (
              <Sparkline
                data={history}
                width={CHART_WIDTH}
                height={90}
                color={rising ? theme.accent : theme.textSecondary}
              />
            ) : (
              <ThemedText themeColor="textSecondary">No price for this treatment.</ThemedText>
            )}
          </ThemedView>
        </ScrollView>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  close: { alignSelf: 'flex-end', padding: Spacing.three },
  closeText: { fontWeight: '600' },
  content: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
  },
  image: { width: 250, height: 349, borderRadius: 12 },
  center: { textAlign: 'center' },
  finishRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' },
  finishButton: {
    minWidth: 90,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  chartCard: {
    alignSelf: 'stretch',
    gap: 8,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
});
