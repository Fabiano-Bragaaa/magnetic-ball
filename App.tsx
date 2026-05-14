import { StyleSheet, View } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

export default function App() {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  const context = useSharedValue({
    x: 0,
    y: 0,
  });

  const isDragging = useSharedValue(false);

  const scale = useDerivedValue(() => {
    return withSpring(isDragging.value ? 1.2 : 1);
  });

  const opacity = useDerivedValue(() => {
    return withSpring(isDragging.value ? 0.7 : 1);
  });

  const color = useDerivedValue(() => {
    const isWhiteSpace = translateY.value < -15;
    const isBlackSpace = translateY.value > 15;

    if (isWhiteSpace) {
      return "#f3fb07";
    }

    if (isBlackSpace) {
      return "#25b790";
    }

    return "#0099ff";
  });

  const animatedColor = useDerivedValue(() => {
    return withTiming(color.value);
  });

  const rStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
      ],
      opacity: opacity.value,
      backgroundColor: animatedColor.value,
    };
  });

  const panGesture = Gesture.Pan()
    .onBegin(() => {
      isDragging.value = true;
      context.value = {
        x: translateX.value,
        y: translateY.value,
      };
    })
    .onUpdate(event => {
      const { translationX, translationY } = event;
      translateX.value = context.value.x + translationX;
      translateY.value = context.value.y + translationY;
    })
    .onFinalize(() => {
      isDragging.value = false;
    });

  return (
    <GestureHandlerRootView style={styles.screen}>
      <View style={styles.topHalf} />
      <View style={styles.bottomHalf} />
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.ball, rStyle]} />
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  topHalf: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  bottomHalf: {
    flex: 1,
    backgroundColor: "#000000",
  },
  ball: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#0099ff",
    position: "absolute",
    alignSelf: "center",
    top: "50%",
    marginTop: -40,
  },
});
