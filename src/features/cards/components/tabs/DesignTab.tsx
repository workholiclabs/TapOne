import React, { useState } from "react";

import {
  Text,
  StyleSheet,
} from "react-native";
import { LivePreview } from "../design/LivePreview";
import { BackgroundPicker } from "../design/BackgroundPicker";
import * as ImagePicker from "expo-image-picker";
import { TemplateSelector } from "../design/TemplateSelector";
import { ColorPicker } from "../design/ColorPicker";
import { CardStyleSelector } from "../design/CardStyleSelector";
import { TypographySelector } from "../design/TypographySelector";
import { useCardBuilder } from "../../hooks/useCardBuilder";


export const DesignTab = () => {
  const [selectedTemplate, setSelectedTemplate] =
    useState("Premium");
  const [selectedColor, setSelectedColor] =
  useState("#7C3AED");
  const [cardStyle, setCardStyle] = useState<
  "rounded" | "square" | "glass"
>("rounded");
const [selectedFont, setSelectedFont] = useState("Inter");
const [backgroundType, setBackgroundType] =
useState("Solid");
const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
const pickBackgroundImage = async () => {
  const permission =
    await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    alert("Gallery permission is required.");
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [16, 9],
    quality: 1,
  });

  if (!result.canceled) {
    setBackgroundImage(result.assets[0].uri);
  }
};
const {
  name,
  designation,
  company,
  phone,
  email,
} = useCardBuilder();
  return (
    <>
      {/* ================= LIVE PREVIEW ================= */}
<Text style={styles.sectionTitle}>
  Live Preview
</Text>

<LivePreview
  name={name}
  designation={designation}
  company={company}
  phone={phone}
  email={email}

  color={selectedColor}
  template={selectedTemplate}
  cardStyle={cardStyle}

  backgroundImage={backgroundImage}
  backgroundType={backgroundType}
/>
{/* ================= TEMPLATES ================= */}

<TemplateSelector
  selectedTemplate={selectedTemplate}
  onSelect={setSelectedTemplate}
/>
{/* ================= THEME COLORS ================= */}

<ColorPicker
  selectedColor={selectedColor}
  onSelect={setSelectedColor}
/>
{/* ================= CARD STYLE ================= */}
<CardStyleSelector
  cardStyle={cardStyle}
  onSelect={setCardStyle}
/>
{/* ================= FONT ================= */}

<TypographySelector
  selectedFont={selectedFont}
  onSelect={setSelectedFont}
/>

<BackgroundPicker
  selected={backgroundType}
  onSelect={setBackgroundType}
  onImagePick={pickBackgroundImage}
/>
    </>
  );
};

const styles = StyleSheet.create({
    sectionTitle: {
  fontSize: 18,
  fontWeight: "700",
  color: "#111827",
  marginBottom: 16,
},


});