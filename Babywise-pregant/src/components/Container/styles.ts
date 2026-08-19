import { StatusBar, StyleSheet } from 'react-native';

import { PRIMARY_COLOR } from '../../appConstants';

const styles = StyleSheet.create({
    safeViewcontainer: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: PRIMARY_COLOR
    },
    container: {
        flex: 1,
        alignItems: 'center'
    },
    statusBarMarginTop: {
        marginTop: StatusBar.currentHeight
    }
});

export default styles;
