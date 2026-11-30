import React from 'react';
import { TouchableOpacity, Text } from 'react-native';
import { styles } from '../styles';
export default function Button({title,onPress,disabled}) {
  return <TouchableOpacity accessibilityRole="button" onPress={onPress} disabled={disabled} style={[styles.button,disabled && {opacity:0.5}]}><Text style={styles.buttonText}>{title}</Text></TouchableOpacity>;
}
