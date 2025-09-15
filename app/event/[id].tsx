import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function EventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View className="flex-1 items-center justify-center">
      <Text className="text-xl font-semibold">Event Detail</Text>
      <Text className="mt-2 text-zinc-600">id: {id}</Text>
    </View>
  );
}
