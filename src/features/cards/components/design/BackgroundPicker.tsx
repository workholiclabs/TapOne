import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

interface Props {
  selected: string;
  onSelect: (value: string) => void;
  onImagePick: () => void;
}

export const BackgroundPicker: React.FC<Props> = ({
  selected,
  onSelect,
  onImagePick,
}) => {
    {selected === "Image" && (
  <TouchableOpacity
    style={styles.uploadButton}
    onPress={onImagePick}
  >
    <Text style={styles.uploadText}>
      Choose Background Image
    </Text>
  </TouchableOpacity>
)}

  const options = [
    "Solid",
    "Gradient",
    "Image",
  ];

  return (
    <>

      <Text style={styles.title}>
        Background
      </Text>

      <View style={styles.container}>

        {options.map((item) => (

          <TouchableOpacity
            key={item}
            style={[
              styles.button,
              selected === item &&
                styles.activeButton,
            ]}
            onPress={() => onSelect(item)}
          >

            <Text
              style={[
                styles.buttonText,
                selected === item &&
                  styles.activeButtonText,
              ]}
            >
              {item}
            </Text>

          </TouchableOpacity>

        ))}

      </View>

    </>
  );
};

const styles = StyleSheet.create({

  title:{
    fontSize:18,
    fontWeight:"700",
    color:"#111827",
    marginBottom:16,
  },

  container:{
    flexDirection:"row",
    justifyContent:"space-between",
    marginBottom:30,
  },

  button:{
    flex:1,
    marginHorizontal:5,

    backgroundColor:"#FFFFFF",

    borderRadius:14,

    paddingVertical:14,

    alignItems:"center",

    borderWidth:1,
    borderColor:"#E5E7EB",
  },

  activeButton:{
    backgroundColor:"#7C3AED",
    borderColor:"#7C3AED",
  },

  buttonText:{
    color:"#6B7280",
    fontWeight:"600",
  },

  activeButtonText:{
    color:"#FFFFFF",
    fontWeight:"700",
  },

  uploadButton: {
  marginTop: 18,
  backgroundColor: "#7C3AED",
  borderRadius: 14,
  paddingVertical: 14,
  alignItems: "center",
},

uploadText: {
  color: "#FFFFFF",
  fontWeight: "700",
},

});