import React from "react";
import { Dimensions, StyleSheet } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const CARD_WIDTH = 300;
const CARD_HEIGHT = 200;
const SWIPE_THRESHOLD = 100;

type DraggableCardProps = {
  id: number;
  color: string;
  onDismiss?: (id: number) => void;
  onBringToFront?: (id: number) => void;
  zIndex: number;
};

export const DraggableCard = ({
  id,
  color,
  onDismiss,
  onBringToFront,
  zIndex,
}: DraggableCardProps) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  const lastTap = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  const centerX = (SCREEN_WIDTH - CARD_WIDTH) / 2;
  const centerY = (SCREEN_HEIGHT - CARD_HEIGHT) / 2;

  const resetPosition = () => {
    "worklet";
    translateX.value = withSpring(0, {
      damping: 15,
      stiffness: 150,
    });
    translateY.value = withSpring(0, {
      damping: 15,
      stiffness: 150,
    });
    rotation.value = withSpring(0, {
      damping: 15,
      stiffness: 150,
    });
    scale.value = withSpring(1, {
      damping: 15,
      stiffness: 150,
    });
  };

  const handleDoubleTap = () => {
    "worklet";
    const now = Date.now();
    if (now - lastTap.value < 300) {
      resetPosition();
    }
    lastTap.value = now;
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      startX.value = translateX.value;
      startY.value = translateY.value;
      // Bring card to front when dragging starts
      if (onBringToFront) {
        runOnJS(onBringToFront)(id);
      }
    })
    .onUpdate((event) => {
      translateX.value = startX.value + event.translationX;
      translateY.value = startY.value + event.translationY;

      // Rotate slightly based on horizontal movement
      rotation.value = event.translationX * 0.1;

      // Scale down slightly while dragging
      scale.value = 0.95;
    })
    .onEnd((event) => {
      const absX = Math.abs(event.translationX);

      // Check for swipe to dismiss
      if (absX > SWIPE_THRESHOLD) {
        // Dismiss card
        const direction = event.translationX > 0 ? 1 : -1;
        translateX.value = withTiming(direction * SCREEN_WIDTH * 1.5, {
          duration: 300,
        });
        opacity.value = withTiming(0, { duration: 300 });
        rotation.value = withTiming(direction * 30, { duration: 300 });

        if (onDismiss) {
          runOnJS(onDismiss)(id);
        }
      } else {
        // Spring back to center
        resetPosition();
      }
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(300)
    .onEnd(() => {
      handleDoubleTap();
    });

  const composedGesture = Gesture.Simultaneous(doubleTapGesture, panGesture);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotation.value}deg` },
        { scale: scale.value },
      ],
      opacity: opacity.value,
    };
  });

  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View
        style={[
          styles.cardContainer,
          {
            left: centerX,
            top: centerY,
            zIndex,
          },
          animatedStyle,
        ]}
      >
        <Animated.View style={[styles.card, { backgroundColor: color }]}>
          {/* Card content can be customized here */}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    position: "absolute",
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
  },
  card: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  cardContent: {
    width: "100%",
    height: "100%",
    borderRadius: 16,
  },
});
