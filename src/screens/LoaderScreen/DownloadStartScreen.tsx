import {NativeStackScreenProps} from '@react-navigation/native-stack';
import React from 'react';
import {Text, View} from 'react-native';
import {DownloadSvg} from '../../assets/svg';
import {ButtonLauncher, LoaderContainer} from '../../components';
import {usePermisionFile} from '../../hooks/usePermisionFile';
import {useSpaceDownload} from '../../hooks/useSpaceDownload';
import {styles} from '../../styles/LoaderStyle';

type InitiationScreenType = NativeStackScreenProps<any>;

export const DownloadStartScreen = React.memo(
  ({navigation}: InitiationScreenType) => {
    const {fetchPermision} = usePermisionFile();
    const {fetchSpace} = useSpaceDownload();

    const onPressDownload = () => {
      if (!fetchPermision()) {
        return;
      }
      if (!fetchSpace()) {
        return;
      }
      return navigation.replace('DownloadScreen');
    };

    return (
      <LoaderContainer>
        <Text style={styles.titleSub}>¡Hola! 👋</Text>
        <Text style={styles.subtitle}>
          Nos alegra verte en {'\n'}
          nuestro proyecto!
        </Text>
        <View style={styles.buttons}>
          <ButtonLauncher
            btnWidth={'100%'}
            background={'#5476db'}
            IconLeft={<DownloadSvg />}
            onPress={onPressDownload}>
            Descargar juego
          </ButtonLauncher>
        </View>
      </LoaderContainer>
    );
  },
);
