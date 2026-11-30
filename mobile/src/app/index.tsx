// src/app/index.tsx
// The Home screen: search Magic cards by name and show the results with prices.
//
// New to React Native? Quick vocabulary:
//   - A "component" is a function that returns what to draw on screen (JSX).
//   - "State" (useState) is data the screen remembers. When it changes, React redraws.
//   - <View> is a box, <Text> is text, <FlatList> is a scrolling list.

import { useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { SCRYFALL_CREDIT, searchCards } from '@/scryfall';
import type { ScryfallCard } from '@/types';

// Scryfall prices are strings like "1.25" (or null). Pick the first one available.
function formatPrice(card: ScryfallCard): string {
  const value = card.prices.usd ?? card.prices.usd_foil ?? card.prices.usd_etched;
  return value ? `$${value}` : 'No price';
}

// One row in the results list.
function CardRow({ card }: { card: ScryfallCard }) {
  return (
    <ThemedView type="backgroundElement" style={styles.row}>
      {card.image_uris ? (
        <Image source={{ uri: card.image_uris.small }} style={styles.image} />
      ) : (
        // Double-faced cards have no top-level image, so show an empty box for now.
        <View style={[styles.image, styles.noImage]} />
      )}
      <View style={styles.rowText}>
        <ThemedText style={styles.cardName}>{card.name}</ThemedText>
        <ThemedText type="small">
          {card.set_name} · #{card.collector_number}
        </ThemedText>
        <ThemedText type="small">{formatPrice(card)}</ThemedText>
      </View>
    </ThemedView>
  );
}

export default function HomeScreen() {
  // State: the things this screen remembers.
  const [query, setQuery] = useState('');
  const [cards, setCards] = useState<ScryfallCard[]>([]);
  const [loading, setLoading] = useState(false);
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
      // Our Scryfall client attaches an HTTP status code to its errors.
      const status = (error as { status?: number }).status;
      if (status === 404) {
        setMessage('No cards found.'); // Scryfall uses 404 for "no matches".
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
          VaultedValue
        </ThemedText>

        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          placeholder="Search Magic cards (e.g. lightning bolt)"
          placeholderTextColor="#8A8A8E"
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
        />

        {loading && <ActivityIndicator style={styles.spinner} />}
        {message && !loading && <ThemedText style={styles.message}>{message}</ThemedText>}

        <FlatList
          data={cards}
          keyExtractor={(card) => card.id}
          renderItem={({ item }) => <CardRow card={item} />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListFooterComponent={
            cards.length > 0 ? (
              <ThemedText type="small" style={styles.credit}>
                {SCRYFALL_CREDIT}
              </ThemedText>
            ) : null
          }
          style={styles.list}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
  },
  title: {
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#F0F0F3',
    color: '#000000',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  spinner: {
    marginTop: Spacing.three,
  },
  message: {
    textAlign: 'center',
    marginTop: Spacing.three,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: BottomTabInset + Spacing.three,
  },
  separator: {
    height: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    padding: 10,
    borderRadius: 12,
    alignItems: 'center',
  },
  image: {
    width: 63,
    height: 88,
    borderRadius: 4,
  },
  noImage: {
    backgroundColor: '#C7C7CC',
  },
  rowText: {
    flex: 1,
    gap: 4,
  },
  cardName: {
    fontWeight: '600',
  },
  credit: {
    textAlign: 'center',
    marginTop: Spacing.three,
  },
});
