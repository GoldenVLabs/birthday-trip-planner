import * as Clipboard from "expo-clipboard";
import { Alert, Linking } from "react-native";

export async function openLocationWithFallback(queryLabel: string, queryUrl: string) {
  try {
    const supported = await Linking.canOpenURL(queryUrl);

    if (!supported) {
      throw new Error("Maps URL unsupported");
    }

    await Linking.openURL(queryUrl);
  } catch {
    await Clipboard.setStringAsync(queryLabel);
    Alert.alert("Location copied", `${queryLabel} copied so you can paste it into Maps.`);
  }
}
