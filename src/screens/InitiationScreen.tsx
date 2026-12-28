import {useFocusEffect} from '@react-navigation/native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import React, {useEffect, useRef} from 'react';
import {Animated, Dimensions, Text, View} from 'react-native';
import {verticalScale} from 'react-native-size-matters';
import * as Progress from 'react-native-progress';
import {LoaderContainer} from '../components';
import {useAppDispatch} from '../hooks/useAppDispatch';
import {useAppSelector} from '../hooks/useAppSelector';
import {styles} from '../styles/LoaderStyle';
import {selectInitial} from '../selectors/appSelectors';
import {fetchInitialApp} from '../thunks/appThunks';
import {autoUpdateLauncher} from '../thunks/launcherTunks';
import {
  selectIsSuccessDownload,
  selectRejectCount,
} from '../selectors/loaderSelectors';

const width = Dimensions.get('window').width;
const LETTERS = 'NEW HORIZON'.split('');

type InitiationScreenType = NativeStackScreenProps<any>;

export const InitiationScreen = React.memo(
  ({navigation}: InitiationScreenType) => {
    const dispatch = useAppDispatch();

    const isInitial = useAppSelector(selectInitial);
    const isSuccessDownload = useAppSelector(selectIsSuccessDownload);
    const rejectCount = useAppSelector(selectRejectCount);

    const letterAnims = useRef(
      LETTERS.map(() => new Animated.Value(0)),
    ).current;
    const logoAnim = useRef(new Animated.Value(0)).current;
    const roleplayAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.sequence([
        Animated.timing(logoAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.stagger(
          70,
          letterAnims.map(anim =>
            Animated.timing(anim, {
              toValue: 1,
              duration: 250,
              useNativeDriver: true,
            }),
          ),
        ),
        Animated.timing(roleplayAnim, {
          toValue: 1,
          duration: 350,
          useNativeDriver: true,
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
        <Animated.Text
          style={{
            position: 'absolute',
            alignSelf: 'center',
            fontSize: width * 1.1,
            fontWeight: '900',
            color: '#647fd3',
            opacity: logoAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.18],
            }),
            transform: [
              {
                scale: logoAnim
