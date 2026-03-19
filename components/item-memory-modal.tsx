import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

type ItemMemoryModalProps = {
  visible: boolean;
  title: string;
  note: string;
  photoUri?: string;
  backgroundColor: string;
  cardColor: string;
  borderColor: string;
  textColor: string;
  subtextColor: string;
  onClose: () => void;
  onSaveNote: (value: string) => void;
  onSavePhoto: (value: string) => void;
  onRemovePhoto: () => void;
};

export function ItemMemoryModal({
  visible,
  title,
  note,
  photoUri,
  backgroundColor,
  cardColor,
  borderColor,
  textColor,
  subtextColor,
  onClose,
  onSaveNote,
  onSavePhoto,
  onRemovePhoto,
}: ItemMemoryModalProps) {
  const [draftNote, setDraftNote] = useState(note);

  useEffect(() => {
    setDraftNote(note);
  }, [note, visible]);

  const choosePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Photos blocked", "Photo library access was denied.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.7,
      allowsEditing: true,
    });

    if (result.canceled || !result.assets[0]?.uri) {
      return;
    }

    onSavePhoto(result.assets[0].uri);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        style={{
          flex: 1,
          backgroundColor,
          justifyContent: "flex-end",
        }}
      >
        <Pressable
          onPress={() => {}}
          style={{
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            backgroundColor: cardColor,
            padding: 20,
            gap: 14,
          }}
        >
          <Text style={{ fontSize: 22, fontWeight: "900", color: textColor }}>{title}</Text>

          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: "800", color: subtextColor }}>Note</Text>
            <TextInput
              multiline
              value={draftNote}
              onChangeText={setDraftNote}
              placeholder="Add a note for this item"
              placeholderTextColor={subtextColor}
              style={{
                minHeight: 96,
                borderRadius: 18,
                borderWidth: 1,
                borderColor,
                color: textColor,
                paddingHorizontal: 14,
                paddingVertical: 12,
                textAlignVertical: "top",
              }}
            />
          </View>

          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: "800", color: subtextColor }}>Photo</Text>
            {photoUri ? (
              <Image
                source={{ uri: photoUri }}
                contentFit="cover"
                style={{ width: "100%", height: 180, borderRadius: 18 }}
              />
            ) : (
              <View
                style={{
                  height: 120,
                  borderRadius: 18,
                  borderWidth: 1,
                  borderColor,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ color: subtextColor }}>No photo added yet</Text>
              </View>
            )}
          </View>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <Pressable
              onPress={choosePhoto}
              style={{
                flex: 1,
                borderRadius: 18,
                borderWidth: 1,
                borderColor,
                paddingVertical: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ color: textColor, fontWeight: "800" }}>Add photo</Text>
            </Pressable>
            <Pressable
              onPress={onRemovePhoto}
              style={{
                flex: 1,
                borderRadius: 18,
                borderWidth: 1,
                borderColor,
                paddingVertical: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ color: textColor, fontWeight: "800" }}>Remove photo</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => {
              onSaveNote(draftNote);
              onClose();
            }}
            style={{
              borderRadius: 18,
              borderWidth: 2,
              borderColor: "#FFC72C",
              backgroundColor: "#E4002B",
              paddingVertical: 14,
              alignItems: "center",
            }}
          >
            <Text style={{ color: "#fff7ed", fontWeight: "900" }}>Done</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
