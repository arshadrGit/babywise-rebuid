import React from 'react';
import { SafeAreaView, StatusBar, View } from 'react-native';
import { PRIMARY_COLOR } from '../../appConstants';
import styles from './styles';

export interface Props {
    children?: any;
    transparentStatusBar?: boolean;
    statusBarColor?: any;
    lightContent?: boolean;
    safeAreaView?: boolean;
    safeAreaViewHeader?: boolean;
    containerStyle?: any;
}

export default class Container extends React.Component<Props> {
    render() {
        const {
            children,
            transparentStatusBar,
            statusBarColor,
            lightContent,
            safeAreaView,
            safeAreaViewHeader,
            containerStyle
        } = this.props;
        const style: any = {
            flex: 0,
            alignItems: 'center',
            backgroundColor: !transparentStatusBar
                ? statusBarColor || PRIMARY_COLOR
                : 'transparent'
        };
        return (
            <>
                <StatusBar
                    backgroundColor={
                        lightContent
                            ? 'transparent'
                            : statusBarColor || PRIMARY_COLOR
                    }
                    barStyle={lightContent ? 'light-content' : 'dark-content'}
                />
                {safeAreaView !== false && <SafeAreaView style={style} />}
                {safeAreaView !== false && safeAreaViewHeader !== false && (
                    <SafeAreaView
                        style={[styles.safeViewcontainer, containerStyle]}>
                        {children}
                    </SafeAreaView>
                )}
                {(safeAreaView === false || safeAreaViewHeader === false) && (
                    <View
                        style={[
                            styles.container,
                            safeAreaViewHeader === false &&
                                styles.statusBarMarginTop
                        ]}>
                        {children}
                    </View>
                )}
            </>
        );
    }
}
