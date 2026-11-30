// src/app/index.tsx
// Home screen: search Magic cards, see a price trend on each row,
// and tap a row to open the detail sheet.

import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CardDetailModal } from '@/components/card-detail-modal';
import { Sparkline } from '@/components/sparkline';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  HISTORY_IS_SAMPLE,
  availableFinishes,
  cardImage,
  formatUsd,
  getPriceHistory,
  priceFor,
} from '@/price-data';
import { SCRYFALL_CREDIT, searchCards } from '@/scryfall';
import type { ScryfallCard } from '@/types';

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function CardRow({ card, onPress }: { card: ScryfallCard; onPress: () => void }) {
  const theme = useTheme();
  const isPremium = card.rarity === 'rare' || card.rarity === 'mythic';
  const finish = availableFinishes(card)[0]; // the row shows the first treatment
  const history = getPriceHistory(card, finish);
  const rising = history ? history[history.length - 1] >= history[0] : true;
  const image = cardImage(card, 'small');

  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      <ThemedView
        type="backgroundElement"
        style={[styles.row, { borderColor: theme.backgroundSelected }]}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <View style={[styles.image, { backgroundColor: theme.backgroundSelected }]} />
        )}
        <View style={styles.rowText}>
          <ThemedText style={styles.cardName}>{card.name}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {card.set_name} · #{card.collector_number}
          </ThemedText>
          <View style={styles.metaRow}>
            <ThemedText type="smallBold">{formatUsd(priceFor(card, finish))}</ThemedText>
            <ThemedText type="small" themeColor={isPremium ? 'gold' : 'textSecondary'}>
              {capitalize(card.rarity)}
            </ThemedText>
          </View>
        </View>
        {history && (
          <Sparkline data={history} color={rising ? theme.accent : theme.textSecondary} />
        )}
      </ThemedView>
    </Pressable>
  );
}

export default function HomeScreen() {
  const theme = useTheme();

  const [query, setQuery] = useState('');
  const [cards, setCards] = useState<ScryfallCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const [selected, setSelected] = useState<ScryfallCard | null>(null); // card shown in the sheet
  const [message, setMessage] = useState<string | null>('Search for a Magic card to get started.');

  async function handleSearch() {
    const trimmed = query.trim();
    if (!trimmed) return;

    setLoading(true);
    setMessage(null);

    try {
      const result = await searchCards(trimmed);
      setCards(result.data);
      if (result.data.length === 0) setMessage('No cards found.');
    } catch (error) {
      setCards([]);
      const status = (error as { status?: number }).status;
      if (status === 404) {
        setMessage('No cards found.');
      } else if (status === 429) {
        setMessage('Too many searches. Wait 30 seconds and try again.');
      } else {
        setMessage('Something went wrong. Check your connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ThemedText type="title" style={styles.title}>
          Vaulted
          <ThemedText type="title" themeColor="gold" style={styles.title}>
            Value
          </ThemedText>
        </ThemedText>

        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundElement,
              color: theme.text,
              borderColor: focused ? theme.accent : theme.backgroundSelected,
            },
          ]}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Search Magic cards (e.g. lightning bolt)"
          placeholderTextColor={theme.textSecondary}
          selectionColor={theme.accent}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
        />

        {loading && <ActivityIndicator color={theme.accent} style={styles.spinner} />}
        {message && !loading && (
          <ThemedText themeColor="textSecondary" style={styles.message}>
            {message}
          </ThemedText>
        )}

        <FlatList
          data={cards}
          keyExtractor={(card) => card.id}
          renderItem={({ item }) => <CardRow card={item} onPress={() => setSelected(item)} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListFooterComponent={
            cards.length > 0 ? (
              <ThemedText type="small" themeColor="textSecondary" style={styles.credit}>
                {SCRYFALL_CREDIT}
                {HISTORY_IS_SAMPLE ? '\nPrice trends are sample data for now.' : ''}
              </ThemedText>
            ) : null
          }
          style={styles.list}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        />
      </SafeAreaView>

      <CardDetailModal card={selected} onClose={() => setSelected(null)} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1, paddingHorizontal: Spacing.three, gap: Spacing.three },
  title: { textAlign: 'center', fontSize: 36, lineHeight: 42 },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  spinner: { marginTop: Spacing.three },
  message: { textAlign: 'center', marginTop: Spacing.three },
  list: { flex: 1 },
  listContent: { paddingBottom: BottomTabInset + Spacing.three },
  separator: { height: 10 },
  row: {
    flexDirection: 'row',
    gap: 12,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  image: { width: 63, height: 88, borderRadius: 4 },
  rowText: { flex: 1, gap: 4 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardName: { fontWeight: '600' },
  credit: { textAlign: 'center', marginTop: Spacing.three },
});
