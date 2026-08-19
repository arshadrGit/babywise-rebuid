import React, { ReactElement } from 'react';
import { Navigation, Options } from 'react-native-navigation';
import { Text, View } from 'react-native';
import getImgByName from '../../assets/imgs/getImgByName';
import i18n from '../../assets/localization/i18n';
import { RedButton } from '../../components/buttons/RedButton';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { END_PREGNANT_CALL_SCREEN } from '../registerScreens';
import { getDefaultOptions } from '../../utils/NavigationUtils';
export type AllProps = Props;

interface Props {
    componentId?: string;
}

interface State {}

const initialState: State = {};
const defaultProps: Props = {};

class EndPregnantCallScreen extends React.Component<AllProps, State> {
    readonly state: State = initialState;
    static defaultProps: Props = defaultProps;

    static startEndPregnantCallScreen() {
        Navigation.showModal({
            component: {
                name: END_PREGNANT_CALL_SCREEN
            }
        }).catch();
    }

    static options(): Options {
        return getDefaultOptions(' ');
    }

    render(): ReactElement<any> {
        return (
            <View style={styles.container}>
                <View>
                    <FastImage
                        source={getImgByName('logo_no_bg')}
                        style={styles.imgHeart}
                        resizeMode={FastImage.resizeMode.contain}
                    />
                    <Text style={styles.titleEmpty}>
                        {i18n.t('Thank you for using our service')}
                    </Text>
                    <Text style={styles.descriptionEmpty}>
                        {i18n.t('You have received a receipt')}
                    </Text>
                    <RedButton
                        title={i18n.t('Finish consultation')}
                        onPress={this.handleFinishPress}
                    />
                </View>
            </View>
        );
    }

    handleFinishPress = (): void => {
        Navigation.dismissModal(this.props.componentId).catch();
    };
}
export default EndPregnantCallScreen;
