import { Options } from 'react-native-navigation/lib/dist/src/interfaces/Options'
import { LIGHT_PRIMARY_COLOR, PRIMARY_COLOR, PRIMARY_COLOR_DARK, GRAY } from '../appConstants'
import { TOP_BAR_COMPONENT } from '../screens/registerScreens'
import { Platform } from 'react-native'
import { getLayoutWithAndroid15Insets, getBottomTabsWithAndroid15Config } from './Android15SafeAreaUtils'

export function getDefaultOptions(
    title?: string | null,
    canBack?: boolean,
    showBottom?: boolean,
    layoutInsets?: { top?: number; bottom?: number }
): Options {
    const baseLayout = getLayoutWithAndroid15Insets({
        backgroundColor: PRIMARY_COLOR,
        orientation: ['portrait'],
    }) as any
    return {
        layout: layoutInsets ? { ...baseLayout, insets: layoutInsets } : baseLayout,
        statusBar: {
            visible: true,
            style: 'light',
            backgroundColor: PRIMARY_COLOR_DARK
        },
        bottomTabs: getBottomTabsWithAndroid15Config({
            backgroundColor: LIGHT_PRIMARY_COLOR,
            titleDisplayMode: 'alwaysShow',
            visible: showBottom,
            drawBehind: true, 
        }),
        topBar: {
            drawBehind: title === null,
            visible: title !== null,
            animate: true,
            noBorder: true,
            title: title === 'no hurt' ? {} : {
                component: {
                    name: TOP_BAR_COMPONENT,
                    alignment: 'center'
                },
            },
            background: {
                color: PRIMARY_COLOR
            },
            elevation: 0,
            backButton: {
                color: GRAY,
                title: ' ',
                visible: canBack && true
            }
        }
    }
}

export function getDefaultTitleOptions(
    title?: string,
    canBack?: boolean,
    showBottom?: boolean,
    layoutInsets?: { top?: number; bottom?: number }
): Options {
    const defaultOptions = getDefaultOptions(title, canBack, showBottom, layoutInsets)
    return {
        ...defaultOptions,
        topBar: {
            ...defaultOptions.topBar,
            title: {
                text: title
            }
        }
    }
}

export function getAuthOptions(title?: string | null, layoutInsets?: { top?: number; bottom?: number }): Options {
    const baseLayout = getLayoutWithAndroid15Insets({
        backgroundColor: PRIMARY_COLOR,
        orientation: ['portrait'],
    }) as any
    return {
        layout: layoutInsets ? { ...baseLayout, insets: layoutInsets } : baseLayout,
        statusBar: { 
            visible: true,
            style: 'light',
            backgroundColor: PRIMARY_COLOR_DARK
        },
        topBar: {
            elevation: 0,
            noBorder: true,
            visible: title !== null,
            animate: true,
            drawBehind: true,
            title: {
                text: title || '',
                fontSize: 18,
                color: GRAY,
                fontFamily: 'Helvetica',
                alignment: 'center'
            },
            backButton: {
                color: GRAY,
                title: ' '
            },
            background: {
                color: PRIMARY_COLOR,
            }
        }
    }
}
