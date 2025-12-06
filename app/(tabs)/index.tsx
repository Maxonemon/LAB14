import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { DraggableCard } from "@/components/DraggableCard";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

type CardData = {
  id: number;
  color: string;
};

const CARD_COLORS = [
  "#FF6B6B",
  "#4ECDC4",
  "#45B7D1",
  "#FFA07A",
  "#98D8C8",
  "#F7DC6F",
  "#BB8FCE",
  "#85C1E2",
];

export default function HomeScreen() {
  const [cards, setCards] = useState<CardData[]>(
    CARD_COLORS.slice(0, 5).map((color, index) => ({
      id: index,
      color,
    }))
  );
  const [cardZIndices, setCardZIndices] = useState<Record<number, number>>(
    () => {
      const initial: Record<number, number> = {};
      CARD_COLORS.slice(0, 5).forEach((_, index) => {
        initial[index] = index;
      });
      return initial;
    }
  );
  const [maxZIndex, setMaxZIndex] = useState(1000);

  const handleDismiss = (id: number) => {
    setCards((prevCards) => prevCards.filter((card) => card.id !== id));
  };

  const handleBringToFront = (id: number) => {
    setMaxZIndex((prev) => {
      const newMax = prev + 1;
      setCardZIndices((prevIndices) => ({
        ...prevIndices,
        [id]: newMax,
      }));
      return newMax;
    });
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <ThemedView style={styles.container}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Draggable Cards</ThemedText>
          <ThemedText style={styles.instructions}>
            Drag cards anywhere • Double tap to reset • Swipe left/right to
            dismiss
          </ThemedText>
        </ThemedView>
        <View style={styles.cardsContainer}>
          {cards.map((card) => (
            <DraggableCard
              key={card.id}
              id={card.id}
              color={card.color}
              onDismiss={handleDismiss}
              onBringToFront={handleBringToFront}
              zIndex={cardZIndices[card.id] ?? 0}
            />
          ))}
        </View>
      </ThemedView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    alignItems: "center",
  },
  instructions: {
    marginTop: 10,
    textAlign: "center",
    opacity: 0.7,
  },
  cardsContainer: {
    flex: 1,
  },
});
