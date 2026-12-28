import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Text, View } from 'react-native';
import { verticalScale } from 'react-native-size-matters';
import * as Progress from 'react-native-progress';
import { LoaderContainer } from '../components';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { selectInitial } from '../selectors/appSelectors';
import { styles } from '../styles/LoaderStyle';
import { fetchInitialApp } from '../thunks/appThunks';
import { autoUpdateLauncher } from '../thunks/launcherThunks';
import {
  selectIsSuccessDownload,
  selectRejectCount,
} from '../selectors/loaderSelectors';

const width = Dimensions.get('window').width;
const LETTERS = 'NEW HORIZON'.split('');

type InitiationScreenType = NativeStackScreenProps<any>;

export const InitiationScreen = React.memo(
  ({ navigation }: InitiationScreenType) => {
    const dispatch = useAppDispatch();
    const isInitial = useAppSelector(selectInitial);
    const isSuccessDownload = useAppSelector(selectIsSuccessDownload);
    const rejectCount = useAppSelector(selectRejectCount);

    const letterAnims = useRef(LETTERS.map(() => new Animated.Value(0))).current;
    const logoAnim = useRef(new Animated.Value(0)).current;
    const roleplayAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.sequence([
        Animated.timing(logoAnim, {
          toValue: 1, duration: 400, useNativeDriver: true,
        }),
        Animated.stagger(70, letterAnims.map(anim =>
          Animated.timing(anim, {
            toValue: 1, duration: 250, useNativeDriver: true,
          })
        )),
        Animated.timing(roleplayAnim, {
          toValue: 1, duration: 350, useNativeDriver: true,
        }),
      ]).start();
    }, []);

    useEffect(() => {
      dispatch(fetchInitialApp());
    }, []);

    useEffect(() => {
      if (isSuccessDownload === false && rejectCount) {
        return navigation.replace('DownloadStartScreen');
      }
      if (rejectCount) {
        return navigation.replace('UpdateStartScreen');
      }
      if (isInitial) {
        dispatch(autoUpdateLauncher());
      }
    }, [isInitial, isSuccessDownload, rejectCount]);

    useFocusEffect(
      React.useCallback(() => {
        if (isInitial) {
          return navigation.replace('Main');
        }
        return () => {};
      }, [isInitial]),
    );

    return (
      <LoaderContainer>
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Animated.Text style={{
            fontSize: 64, fontWeight: 'bold', color: '#647fd3',
            opacity: logoAnim,
            transform: [{ scale: logoAnim.interpolate({
              inputRange: [0, 1], outputRange: [0.5, 1],
            })}],
          }}>NH</Animated.Text>

          <View style={{ flexDirection: 'row', marginTop: 10 }}>
            {LETTERS.map((letter, i) => (
              <Animated.Text key={i} style={{
                fontSize: 32, fontWeight: 'bold', color: '#ffffff',
                letterSpacing: 2, opacity: letterAnims[i],
                transform: [{ translateY: letterAnims[i].interpolate({
                  inputRange: [0, 1], outputRange: [20, 0],
                })}],
              }}>{letter}</Animated.Text>
            ))}
          </View>

          <Animated.Text style={{
            fontSize: 16, color: '#647fd3', letterSpacing: 8,
            marginTop: 6, opacity: roleplayAnim,
          }}>ROLEPLAY</Animated.Text>
        </View>

        <View style={styles.progress}>
          <Text style={styles.starting}>CARGANDO LA APLICACIÓN...</Text>
          <Text style={styles.progressPercent}>
            {isInitial && (
              <Progress.Bar
                style={{ marginTop: 20 }}
                animated={true}
                useNativeDriver={true}
                indeterminate={true}
                borderWidth={0}
                color={'#647fd3'}
                unfilledColor={'#2f3545'}
                borderRadius={20}
                height={10}
                width={width - verticalScale(40)}
              />
            )}
          </Text>
        </View>
      </LoaderContainer>
    );
  },
);
