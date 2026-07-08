import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ImageBackground,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import QRCode from "react-native-qrcode-svg";

import ProfileImage from "../../../../assets/images/profile.png";

interface LivePreviewProps {
  name: string;
  designation: string;
  company: string;
  phone: string;
  email: string;

  color: string;
  template: string;
  cardStyle: string;

  backgroundImage?: string | null;
  backgroundType?: string;
}

export const LivePreview: React.FC<LivePreviewProps> = ({
  name,
  designation,
  company,
  phone,
  email,
  color,
  cardStyle,
  backgroundImage,
  backgroundType,
}) => {
  const borderRadius =
    cardStyle === "square" ? 12 : 24;

  const CardContent = (
    <BlurView
      intensity={cardStyle === "glass" ? 35 : 0}
      style={[
        styles.card,
        {
          borderRadius,
        },
      ]}
    >
      <LinearGradient
        colors={[color, "#5B21B6"]}
        style={styles.gradient}
      >
        {/* Profile */}

        <View style={styles.topSection}>
          <Image
            source={ProfileImage}
            style={styles.profileImage}
          />

          <View style={styles.info}>
            <Text style={styles.name}>
              {name}
            </Text>

            <Text style={styles.designation}>
              {designation}
            </Text>

            <Text style={styles.company}>
              {company}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Contact */}

        <View>
          <Text style={styles.contact}>
            📞 {phone}
          </Text>

          <Text style={styles.contact}>
            ✉ {email}
          </Text>

          <Text style={styles.contact}>
            🌐 tapone.app
          </Text>
        </View>

        <View style={styles.footer}>

          <QRCode
            value={`https://tapone.app/u/${name}`}
            size={58}
            backgroundColor="white"
          />

          <View style={styles.footerRight}>
            <Text style={styles.tapOne}>
              TapOne
            </Text>

            <Text style={styles.nfc}>
              NFC Ready
            </Text>
          </View>

        </View>

      </LinearGradient>
    </BlurView>
  );

  if (
    backgroundType === "Image" &&
    backgroundImage
  ) {
    return (
      <ImageBackground
        source={{ uri: backgroundImage }}
        style={{
          borderRadius,
          overflow: "hidden",
          marginBottom: 30,
        }}
        imageStyle={{
          borderRadius,
        }}
      >
        {CardContent}
      </ImageBackground>
    );
  }

  return CardContent;
};

const styles = StyleSheet.create({

  card: {
    overflow: "hidden",
    marginBottom: 30,
  },

  gradient: {
    padding: 24,
  },

  topSection: {
    flexDirection: "row",
    alignItems: "center",
  },

  profileImage: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 3,
    borderColor: "#FFF",
  },

  info: {
    flex: 1,
    marginLeft: 18,
  },

  name: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "700",
  },

  designation: {
    marginTop: 4,
    color: "#E9D5FF",
    fontSize: 14,
  },

  company: {
    marginTop: 3,
    color: "#DDD6FE",
    fontSize: 13,
  },

  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.25)",
    marginVertical: 20,
  },

  contact: {
    color: "#FFF",
    fontSize: 14,
    marginBottom: 10,
  },

  footer: {
    marginTop: 26,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  footerRight: {
    alignItems: "flex-end",
  },

  tapOne: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 18,
  },

  nfc: {
    color: "#DDD6FE",
    marginTop: 6,
    fontSize: 13,
  },

});