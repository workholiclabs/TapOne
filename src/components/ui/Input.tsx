import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({ label, error, leftIcon, rightIcon, containerStyle, style, ...props }) => {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.inputWrap, focused && styles.focused, error && styles.errored]}>
        {leftIcon ? <View style={styles.leftIcon}>{leftIcon}</View> : null}
        <TextInput
          {...props}
          placeholderTextColor="#9CA3AF"
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          style={[styles.input, props.multiline && styles.multiline, style]}
        />
        {rightIcon ? <View style={styles.rightIcon}>{rightIcon}</View> : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  label: { color: colors.textPrimary, fontFamily: 'Inter-SemiBold', fontSize: 13, marginBottom: 8 },
  inputWrap: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E5E7EB',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 52,
    paddingHorizontal: 14,
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 1,
  },
  focused: { borderColor: colors.primary, shadowOpacity: 0.1 },
  errored: { borderColor: colors.error },
  input: { color: colors.textPrimary, flex: 1, fontFamily: 'Inter-Regular', fontSize: 15, paddingVertical: 12 },
  multiline: { minHeight: 108, textAlignVertical: 'top' },
  leftIcon: { marginRight: 10 },
  rightIcon: { marginLeft: 10 },
  error: { color: colors.error, fontFamily: 'Inter-Regular', fontSize: 12, marginTop: 6 },
});
